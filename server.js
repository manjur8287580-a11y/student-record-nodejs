const http = require("http");
const fs = require("fs");

const PORT = 3000;
const DATA_FILE = "students.json";

const server = http.createServer((req, res) => {
   
    if (req.method === "GET" && req.url === "/") {
        res.writeHead(200, { "Content-Type": "text/html" });

        res.end(`
            <!DOCTYPE html>
            <html>
            <head>
                <title>Student Records</title>
                <style>
                    body {
                        font-family: Arial, sans-serif;
                        background: #f4f4f4;
                        padding: 40px;
                    }

                    .container {
                        max-width: 500px;
                        margin: auto;
                        background: white;
                        padding: 25px;
                        border-radius: 10px;
                        box-shadow: 0 0 10px #ccc;
                    }

                    h1 {
                        text-align: center;
                    }

                    label {
                        display: block;
                        margin-top: 15px;
                    }

                    input {
                        width: 100%;
                        padding: 10px;
                        margin-top: 5px;
                        box-sizing: border-box;
                    }

                    button {
                        width: 100%;
                        padding: 12px;
                        margin-top: 20px;
                        background: #007bff;
                        color: white;
                        border: none;
                        cursor: pointer;
                    }

                    button:hover {
                        background: #0056b3;
                    }

                    a {
                        display: block;
                        text-align: center;
                        margin-top: 20px;
                    }
                </style>
            </head>

            <body>
                <div class="container">
                    <h1>Student Record Form</h1>

                    <form method="POST" action="/students">

                        <label>Student Name</label>
                        <input type="text" name="name" required>

                        <label>Roll Number</label>
                        <input type="text" name="roll" required>

                        <label>Course</label>
                        <input type="text" name="course" required>

                        <label>Email</label>
                        <input type="email" name="email" required>

                        <button type="submit">Add Student</button>
                    </form>

                    <a href="/students">View Student Records</a>
                </div>
            </body>
            </html>
        `);

        return;
    }

   
    if (req.method === "POST" && req.url === "/students") {
        let body = "";

        req.on("data", (chunk) => {
            body += chunk.toString();
        });

        req.on("end", () => {
            const params = new URLSearchParams(body);

            const student = {
                name: params.get("name"),
                roll: params.get("roll"),
                course: params.get("course"),
                email: params.get("email")
            };

            fs.readFile(DATA_FILE, "utf8", (err, data) => {
                let students = [];

                if (!err && data) {
                    try {
                        students = JSON.parse(data);
                    } catch (error) {
                        students = [];
                    }
                }

                students.push(student);

                fs.writeFile(
                    DATA_FILE,
                    JSON.stringify(students, null, 2),
                    (writeErr) => {
                        if (writeErr) {
                            res.writeHead(500, {
                                "Content-Type": "text/html"
                            });

                            res.end("<h1>Error saving student record</h1>");
                            return;
                        }

                        res.writeHead(302, {
                            Location: "/students"
                        });

                        res.end();
                    }
                );
            });
        });

        return;
    }

   
    if (req.method === "GET" && req.url === "/students") {
        fs.readFile(DATA_FILE, "utf8", (err, data) => {
            let students = [];

            if (!err && data) {
                try {
                    students = JSON.parse(data);
                } catch (error) {
                    students = [];
                }
            }

            let rows = "";

            students.forEach((student, index) => {
                rows += `
                    <tr>
                        <td>${index + 1}</td>
                        <td>${student.name}</td>
                        <td>${student.roll}</td>
                        <td>${student.course}</td>
                        <td>${student.email}</td>
                    </tr>
                `;
            });

            if (students.length === 0) {
                rows = `
                    <tr>
                        <td colspan="5">No student records found.</td>
                    </tr>
                `;
            }

            res.writeHead(200, {
                "Content-Type": "text/html"
            });

            res.end(`
                <!DOCTYPE html>
                <html>
                <head>
                    <title>Student Records</title>

                    <style>
                        body {
                            font-family: Arial, sans-serif;
                            padding: 30px;
                            background: #f4f4f4;
                        }

                        .container {
                            max-width: 900px;
                            margin: auto;
                            background: white;
                            padding: 25px;
                            border-radius: 10px;
                        }

                        h1 {
                            text-align: center;
                        }

                        table {
                            width: 100%;
                            border-collapse: collapse;
                            margin-top: 20px;
                        }

                        th, td {
                            border: 1px solid #ccc;
                            padding: 10px;
                            text-align: center;
                        }

                        th {
                            background: #007bff;
                            color: white;
                        }

                        a {
                            display: inline-block;
                            margin-top: 20px;
                        }
                    </style>
                </head>

                <body>
                    <div class="container">
                        <h1>Student Records</h1>

                        <table>
                            <tr>
                                <th>S.No</th>
                                <th>Name</th>
                                <th>Roll Number</th>
                                <th>Course</th>
                                <th>Email</th>
                            </tr>

                            ${rows}
                        </table>

                        <a href="/">Add New Student</a>
                    </div>
                </body>
                </html>
            `);
        });

        return;
    }

    
    res.writeHead(404, {
        "Content-Type": "text/html"
    });

    res.end("<h1>404 - Page Not Found</h1>");
});

server.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
});