function loginUser() {
    const usernameInput = document.getElementById('username');
    const passwordInput = document.getElementById('password');
    const username = usernameInput.value.trim();
    const password = passwordInput.value.trim();

    // Require username and password before sending login request.
    if (!username) {
        displayError('Username is required.');
        usernameInput.focus();
        return;
    }

    if (!password) {
        displayError('Password is required.');
        passwordInput.focus();
        return;
    }

    try {
        // Send login request to backend API.
        var xhr = new XMLHttpRequest();
        xhr.open("POST", "/todoapi/users/login", true);
        
        // Set the Authorization header with Basic Auth credentials.
        xhr.setRequestHeader(
            'Authorization',
            'Basic ' + btoa(username + ':' + password)
        );

        xhr.onreadystatechange = function () {
            if (xhr.readyState === 4 && xhr.status === 200) {
                // Successful login: Store the returned token in localStorage.
                const token = JSON.parse(this.responseText).token;
                localStorage.setItem('token', token);
                console.log('Login successful');

                // Go to the home page for the app.
                window.location.href = "list-list.html";

            } else if (xhr.readyState === 4) {
                // Parse the responseText into a JSON object for error handling.
                const responseJson = JSON.parse(this.responseText);

                const errorMessage = '' // Lead with string to convert other items
                    + this.status
                    + ' - ' + this.statusText
                    + ': ' + responseJson.message;

                displayError(errorMessage);
                console.log(errorMessage);
            }
        };

        xhr.send(); // Don't forget to actually send the request!

    } catch (e) {
        console.error("Login request failed", e);
    }
}