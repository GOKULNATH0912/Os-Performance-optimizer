import psutil
import requests
import time
import socket

device_id=socket.gethostname()

SERVER_URL="http://localhost:5000/api/send_metrics"

while True:

    cpu=psutil.cpu_percent(interval=1)
    memory=psutil.virtual_memory().percent
    process=len(psutil.pids())

    data={
        "device_id":device_id,
        "cpu":cpu,
        "memory":memory,
        "process":process
    }

    try:
        requests.post(SERVER_URL,json=data)
        print("Metrics sent:",data)

    except:
        print("Server not reachable")

    time.sleep(5)