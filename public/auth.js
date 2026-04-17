function showMessage(text, type) {
    const msg = document.getElementById("msg");
    msg.innerText = text;
    msg.className = "msg " + type;
}

async function login() {

    const username = document.getElementById("username").value;
    const password = document.getElementById("password").value;

    const res = await fetch("/login", {
        method: "POST",
        headers: {
            "Content-Type": "application/x-www-form-urlencoded"
        },
        body: `username=${username}&password=${password}`
    });

    const data = await res.json();

    if (data.success) {

        showMessage("Login successful!", "success");

        setTimeout(() => {
            window.location.href = "/dashboard";
        }, 800);

    } else {

        showMessage(
            data.message || "Login failed",
            "error"
        );
    }
}

// REGISTER
async function register() {

    const username = document.getElementById("username").value;
    const password = document.getElementById("password").value;

    const res = await fetch("/register", {
        method: "POST",
        headers: {
            "Content-Type": "application/x-www-form-urlencoded"
        },
        body: `username=${username}&password=${password}`
    });

    const text = await res.text();
    alert(text);
}