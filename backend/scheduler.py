def optimize_system(cpu, memory, process):

    if cpu > 85:
        return "High CPU usage. Close heavy applications."

    elif memory > 80:
        return "Memory usage high. Consider freeing RAM."

    elif process > 300:
        return "Too many processes running."

    else:
        return "System running normally."