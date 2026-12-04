import paramiko

HOST = "187.127.148.61"
USER = "root"
PASSWORD = __import__("os").environ.get("VPS_PASSWORD") or __import__("getpass").getpass("VPS root password: ")

ssh = paramiko.SSHClient()
ssh.set_missing_host_key_policy(paramiko.AutoAddPolicy())
ssh.connect(HOST, username=USER, password=PASSWORD, timeout=10)

stdin, stdout, stderr = ssh.exec_command("find /docker /etc -name '*traefik*' 2>/dev/null; docker inspect traefik-traefik-1 --format '{{json .Mounts}}'")
print(stdout.read().decode())

ssh.close()
