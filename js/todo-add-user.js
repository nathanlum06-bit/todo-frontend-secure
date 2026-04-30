function addUser()
{
    //Gets input from text boxes and validates them
    const firstName = document.getElementById("firstName").value.trim();
    const lastName = document.getElementById("lastName").value.trim();
    const username = document.getElementById("username").value.trim();
    const password = document.getElementById("password").value.trim();
    const errorMessageElement = document.getElementById("page-error-message");

    // Clear any previous error message.
    errorMessageElement.textContent = "";

    // Validate required fields.
    if (!firstName) {
        errorMessageElement.textContent = "First name is required.";
        document.getElementById("firstName").focus();
        return;
    }

    if (!lastName) {
        errorMessageElement.textContent = "Last name is required.";
        document.getElementById("lastName").focus();
        return;
    }

    if (!username) {
        errorMessageElement.textContent = "Username is required.";
        document.getElementById("username").focus();
        return;
    }

    if (!password) {
        errorMessageElement.textContent = "Password is required.";
        document.getElementById("password").focus();
        return;
    }
    // Assembling that data into a JSON object that we will send to database
    
    const userData = {
        firstName: firstName,
        lastName: lastName,
        username: username,
        password: password
    };

    // Send the user data to the backend API to create the user.
    const xhr = new XMLHttpRequest();
    xhr.open("POST", "/todoapi/users");

    //What type we are sending
    xhr.setRequestHeader("Content-Type", "application/json");
    
    xhr.onreadystatechange = function () 
    {
    if (xhr.readyState === 4) 
        {
            //Was a user successfully created?
            if (xhr.status === 201) 
                {
                // Upon successful creation of a user, the todo backend actually
                // logins the user and returns a token in the response body.
                // Store the token and redirect to the todo list page.
                const responseJson = JSON.parse(this.responseText);
                const token = responseJson.token;
                localStorage.setItem('token', token);
                console.log('User created and logged in successfully');
        
                window.location.href = "list-list.html";
                } else 
                    {
                    // Display error message from backend API response.
                    const responseJson = JSON.parse(this.responseText);
                    const errorMessage = '' // (Lead with string to convert other items to string.)
                    + this.status
                    + ' - ' + this.statusText
                    + ': ' + this.message;

                    console.log(errorMessage);
                    errorMessageElement.textContent = errorMessage;
                    }
        }
    }

    xhr.send(JSON.stringify(userData));
}