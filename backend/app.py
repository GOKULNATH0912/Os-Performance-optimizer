import os
from flask import Flask, jsonify, render_template, request
from backend.database import get_db_connection
from backend.scheduler import optimize_system
from scripts.predict_load import predict_load

base_dir = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))

app = Flask(__name__, template_folder=os.path.join(base_dir, "frontend", "templates"),
            static_folder=os.path.join(base_dir, "frontend", "static"))



@app.route("/")
def dashboard():
    return render_template("dashboard.html")


@app.route("/api/metrics")
def get_metrics():

    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)

    cursor.execute("""
    SELECT * FROM system_metrics
    ORDER BY timestamp DESC
    LIMIT 10
    """)

    data = cursor.fetchall()

    cursor.close()
    conn.close()

    for row in data:

        row["prediction"] = predict_load(
            row["cpu_usage"],
            row["memory_usage"],
            row["process_count"]
        )

        row["suggestion"] = optimize_system(
            row["cpu_usage"],
            row["memory_usage"],
            row["process_count"]
        )

    return jsonify(data)


@app.route("/api/send_metrics", methods=["POST"])
def receive_metrics():

    data = request.json

    device = data["device_id"]
    cpu = data["cpu"]
    memory = data["memory"]
    process = data["process"]

    conn = get_db_connection()
    cursor = conn.cursor()

    query = """
    INSERT INTO system_metrics(device_id,cpu_usage,memory_usage,process_count,timestamp)
    VALUES(%s,%s,%s,%s,NOW())
    """

    cursor.execute(query, (device, cpu, memory, process))

    conn.commit()

    cursor.close()
    conn.close()

    return {"status": "success"}


if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5000, debug=True)