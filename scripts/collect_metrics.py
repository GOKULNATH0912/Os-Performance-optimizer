import psutil

def collect_metrics():

    cpu_usage = psutil.cpu_percent(interval=1)

    memory_usage = psutil.virtual_memory().percent

    process_count = len(psutil.pids())

    return cpu_usage, memory_usage, process_count