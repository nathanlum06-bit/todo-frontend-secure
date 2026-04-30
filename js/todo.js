// FIRST: Initialize the page
whenDocumentIsReady(doAllTheThings);
console.log("Example Change");

// SECOND: Check whether the document (DOM) has finished loading.
function whenDocumentIsReady(callback) {
    if (document.readyState === 'loading' || document.readyState === 'interactive') {
        document.addEventListener('DOMContentLoaded', callback);
    } else {
        callback();
    }
}

// THIRD: The callback function provided to whenDocumentIsReady()
function doAllTheThings() {
    console.log('Doing all the things!!!!!!');
    setPageHeaderDiv();
}

// Helper to get the token for your API calls
function getAuthHeaderWithBearerToken() {
    const token = localStorage.getItem('token');
    let authHeader = '';
    if (token) {
        authHeader = 'Bearer ' + token;
    }
    return authHeader;
}

// Logic to find the div and trigger the info setter
function setPageHeaderDiv() {
    console.log("Looking for #auth-div...");

    const authDiv = document.getElementById("auth-div");
    console.log("document.getElementById('auth-div') result:", authDiv);

    if (authDiv) {
        setUserInfoInDiv(authDiv);
    } else {
        console.log("auth-div does not exist");
    }
}

// Logic to inject the placeholder text
function setUserInfoInDiv(authDiv) {
    const xhr = new XMLHttpRequest();
    xhr.open("GET", "/todoapi/users");
    xhr.setRequestHeader("Authorization", getAuthHeaderWithBearerToken());

    xhr.onreadystatechange = function () {
        if (xhr.readyState === 4) {
            if (xhr.status === 200) {
                const responseJson = JSON.parse(this.responseText);
                const currentUser = responseJson.user;

                let userString = 'Hello, ' + currentUser.firstName + ' ' + 
                                 currentUser.lastName + ' (' + currentUser.username + ')';

                let logoutButton = '<a href="javascript:void(0)" onclick="logout()">(Logout)</a>';
                
                authDiv.innerHTML = userString + "&nbsp;&nbsp;" + logoutButton;
            } else {
                authDiv.textContent = "Not logged in";
                alert("User not logged in");
                window.location.href = "list-login.html";
            }
        }
    };
    xhr.send();
}

    function logout() {
    // Send logout request to backend API.
    var xhr = new XMLHttpRequest();
    xhr.open("POST", "/todoapi/users/logout", true);
    xhr.setRequestHeader("Authorization", getAuthHeaderWithBearerToken());

    xhr.onreadystatechange = function () {
        if (xhr.readyState === 4 && xhr.status === 200) {
            console.log("Logout success ");
            // Remove the token from localStorage and go to the login page.
            //localStorage.removeItem('token');
            window.location.href = "list-login.html"
        } else if (xhr.readyState === 4) {
            // Parse the this.responseText into a JSON object.
            const responseJson = JSON.parse(this.responseText);
            const errorMessage = '' // (Lead with string to convert other items
                + responseJson.status
                + ' - ' + responseJson.statusText
                + ': ' + responseJson.message;
            alert(errorMessage);
            console.log(errorMessage);
            console.log('username :', httpLoginRequest.data);
        }
    };
    xhr.send();
}