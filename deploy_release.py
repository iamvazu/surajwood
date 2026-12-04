"""
SurajWood release: commit + push to GitHub, upload changed files to the Hostinger VPS,
rebuild the frontend and WhatsApp-agent Docker containers, then verify.

Run from the project root (C:\\Users\\dell\\Desktop\\surajwood):
    python deploy_release.py

The VPS root password is read from the VPS_PASSWORD environment variable, or asked for.
It is never stored in this file.
"""
import glob
import os
import posixpath
import subprocess
import sys
import getpass

import paramiko

if hasattr(sys.stdout, "reconfigure"):
    sys.stdout.reconfigure(encoding="utf-8", errors="replace")


class _Tee:
    def __init__(self, *streams):
        self.streams = streams
    def write(self, data):
        for st in self.streams:
            try:
                st.write(data); st.flush()
            except Exception:
                pass
    def flush(self):
        for st in self.streams:
            try:
                st.flush()
            except Exception:
                pass


sys.stdout = _Tee(sys.stdout, open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "deploy_log.txt"), "w", encoding="utf-8"))

HOST = "187.127.148.61"
USER = "root"
BASE_COMMIT = "3bcef97"  # last commit that is already on GitHub
ROOT = os.path.dirname(os.path.abspath(__file__))

ADD_PATHS = [
    "surajwood-frontend/app",
    "surajwood-frontend/components",
    "surajwood-frontend/data",
    "surajwood-frontend/public/certificates",
    "surajwood-frontend/public/images/certificates",
    "surajwood-frontend/public/images/products/membrane-shutters/designs",
    "surajwood-wa-agent/src",
    "certificates",
    ".gitignore",
] + sorted(glob.glob(os.path.join(ROOT, "*.py")))

COMMIT_MSG = """feat: certifications showcase, membrane shutter designs, WhatsApp bot recovery

- Add CertificationsShowcase (ZED Gold, GREENGUARD, BIFMA L3, ISO 9001/14001/45001, CE)
  to home and about pages with official PDFs and preview images
- Cache-bust certificate preview images (-v2) so stale blank previews are not reused
- Add membrane shutter design gallery and updates to downloads/footer
- WhatsApp agent: auto-recovery of logged-out sessions, QR / pairing-code portal
- Remove hard-coded VPS password from helper scripts (now read from VPS_PASSWORD)

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>
Claude-Session: https://claude.ai/code/session_01UALcEVqUwA95UySK6yAjU9
"""


def git(*args, check=True):
    print(f"\n$ git {' '.join(args)}")
    r = subprocess.run(["git", *args], cwd=ROOT, text=True, capture_output=True)
    print((r.stdout or "") + (r.stderr or ""))
    if check and r.returncode != 0:
        sys.exit(f"git {args[0]} failed")
    return r


def step_git():
    print("=" * 60 + "\n1) COMMIT + PUSH TO GITHUB\n" + "=" * 60)
    existing = [p for p in ADD_PATHS if os.path.exists(os.path.join(ROOT, p))]
    git("add", "-A", "--", *existing)
    if git("diff", "--cached", "--quiet", check=False).returncode != 0:
        git("commit", "-m", COMMIT_MSG)
    else:
        print("Nothing new to commit.")
    for remote in ("origin", "public"):
        git("push", remote, "main", check=False)


def changed_files():
    r = git("diff", "--name-only", "--diff-filter=AMR", BASE_COMMIT, "HEAD")
    return [f.strip() for f in r.stdout.splitlines() if f.strip()]


def run(ssh, cmd):
    print(f"\n[VPS] {cmd}")
    _, stdout, _ = ssh.exec_command(cmd, get_pty=True)
    out = []
    for line in iter(stdout.readline, ""):
        print(line, end="")
        out.append(line)
    code = stdout.channel.recv_exit_status()
    return code, "".join(out).strip()


def mkdirs(sftp, remote_dir):
    parts = remote_dir.strip("/").split("/")
    cur = ""
    for p in parts:
        cur += "/" + p
        try:
            sftp.stat(cur)
        except IOError:
            sftp.mkdir(cur)


def step_deploy(files):
    print("=" * 60 + "\n2) UPLOAD + REBUILD ON HOSTINGER VPS\n" + "=" * 60)
    password = os.environ.get("VPS_PASSWORD") or getpass.getpass("VPS root password: ")
    ssh = paramiko.SSHClient()
    ssh.set_missing_host_key_policy(paramiko.AutoAddPolicy())
    ssh.connect(HOST, username=USER, password=password, timeout=30)
    sftp = ssh.open_sftp()

    label = '{{ index .Config.Labels "com.docker.compose.project.working_dir" }}'
    targets = {}
    for prefix, container, fallback in (
        ("surajwood-frontend/", "surajwood-frontend", "/var/www/surajwood_repo/surajwood-frontend"),
        ("surajwood-wa-agent/", "surajwood-wa-agent", "/var/www/surajwood-wa-agent"),
    ):
        _, wd = run(ssh, f"docker inspect {container} --format '{label}' 2>/dev/null")
        wd = wd.splitlines()[-1].strip() if wd else ""
        targets[prefix] = wd if wd.startswith("/") else fallback
        print(f"-> {container} builds from {targets[prefix]}")

    uploaded = {p: 0 for p in targets}
    for f in files:
        for prefix, remote_root in targets.items():
            if f.startswith(prefix):
                local = os.path.join(ROOT, *f.split("/"))
                remote = posixpath.join(remote_root, f[len(prefix):])
                mkdirs(sftp, posixpath.dirname(remote))
                sftp.put(local, remote)
                uploaded[prefix] += 1
    print(f"\nUploaded: {uploaded}")
    sftp.close()

    for prefix, remote_root in targets.items():
        if uploaded[prefix]:
            code, _ = run(ssh, f"cd {remote_root} && docker compose up -d --build 2>&1 | tail -25")
            print(f"[rebuild {prefix.strip('/')}] exit {code}")

    run(ssh, "docker ps --format '{{.Names}}  {{.Status}}' | grep surajwood")
    run(ssh, "sleep 15; curl -s localhost:3005/health; echo")
    run(ssh, "curl -s -o /dev/null -w 'images/certificates/greenguard-compliance-v2.jpg -> %{http_code}\\n' "
             "https://surajwood.com/images/certificates/greenguard-compliance-v2.jpg")
    ssh.close()


if __name__ == "__main__":
    step_git()
    step_deploy(changed_files())
    print("\nDONE. Next: open https://wa.surajwood.com/qr and scan it from the business WhatsApp phone.")
