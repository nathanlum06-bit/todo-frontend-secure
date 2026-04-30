let encodedListName = urlParam("listName");
let listName = decodeURIComponent(encodedListName);
let listId = urlParam("id"); 

const ITEM_STATE_IN_PROGRESS   = 'in-progress';
const ITEM_STATE_COMPLETE      = 'complete';
const ITEM_STATE_IN_CANCELED   = 'canceled';

function urlParam(name) {
    var results = new RegExp("[\\?&]" + name + "=([^&]*)").exec(window.location.href);
    if (results == null) {
        return null;
    } else {
        return results[1] || 0;
    }
}

//-----------------------------------------------------------------------------------------

function DisplayListItemTable() {
    let theXmlHttpRequest = new XMLHttpRequest();
    theXmlHttpRequest.onreadystatechange = function () {
        if (this.readyState === 4 && this.status === 200) {
            let responseJson = JSON.parse(this.responseText);
            createListItemTableWithListItems(responseJson.items);
        }
    };
    theXmlHttpRequest.open("GET", "/todoapi/lists/" + listId + "/items", true);
    
    // AUTHENTICATION
    const authHeader = getAuthHeaderWithBearerToken();
    if (authHeader !== "") {
        theXmlHttpRequest.setRequestHeader("Authorization", authHeader);
    }

    theXmlHttpRequest.send();
}

//-----------------------------------------------------------------------------------------

function updateStateForItemAtIndex(itemIndex) {
    let itemIdInputs = document.querySelectorAll('input[name="itemId"]');
    let itemCheckBoxInputs = document.querySelectorAll('input[name="itemCheckbox"]');

    let itemId = itemIdInputs[itemIndex].value;
    let itemState = (itemCheckBoxInputs[itemIndex].checked)
        ? ITEM_STATE_COMPLETE : ITEM_STATE_IN_PROGRESS;

    let jsonDataString = JSON.stringify({ "state": itemState });

    let theXmlHttpRequest = new XMLHttpRequest(); 
    theXmlHttpRequest.onreadystatechange = function () {
        if (this.readyState === 4 && this.status === 200) {
            let itemStateInputs = document.querySelectorAll('input[name="itemState"]');
            itemStateInputs[itemIndex].value = itemState;
        }
    };

    theXmlHttpRequest.open('PUT', '/todoapi/lists/' + listId + '/items/' + itemId, true);
    theXmlHttpRequest.setRequestHeader("Content-Type", "application/json");

    const authHeader = getAuthHeaderWithBearerToken();
    if (authHeader !== "") {
        theXmlHttpRequest.setRequestHeader("Authorization", authHeader);
    }

    theXmlHttpRequest.send(jsonDataString);
}

//-----------------------------------------------------------------------------------------

function updateItemStateTextAtIndex(itemIndex) {
    document.getElementById('page-message').innerHTML = '';

    let itemIdInputs = document.querySelectorAll('input[name="itemId"]');
    let itemStateInputs = document.querySelectorAll('input[name="itemState"]');
    let userInputItemState = itemStateInputs[itemIndex].value;

    switch (userInputItemState) {
        case ITEM_STATE_IN_PROGRESS:
        case ITEM_STATE_COMPLETE:
        case ITEM_STATE_IN_CANCELED:
            break;
        default:
            document.getElementById('page-message').innerHTML = 'Invalid item state';
            itemStateInputs[itemIndex].focus();
            itemStateInputs[itemIndex].select();
            return;
    }

    let itemId = itemIdInputs[itemIndex].value;
    let itemCheckboxInputs = document.querySelectorAll('input[name="itemCheckbox"]');

    itemCheckboxInputs[itemIndex].checked = (userInputItemState === ITEM_STATE_COMPLETE);
    
    let jsonDataString = JSON.stringify({ "state": userInputItemState });

    let theXmlHttpRequest = new XMLHttpRequest();
    theXmlHttpRequest.onreadystatechange = function () {
        if (this.readyState === 4 && this.status === 200) {
            DisplayListItemTable();
        }
    };

    theXmlHttpRequest.open('PUT', '/todoapi/lists/' + listId + '/items/' + itemId, true);
    theXmlHttpRequest.setRequestHeader("Content-Type", "application/json");

    const authHeader = getAuthHeaderWithBearerToken();
    if (authHeader !== "") {
        theXmlHttpRequest.setRequestHeader("Authorization", authHeader);
    }

    theXmlHttpRequest.send(jsonDataString);
}

//-----------------------------------------------------------------------------------------

function updateItemState(listId, itemId, itemState, itemIndex) {
    let jsonDataString = JSON.stringify({ "state": itemState });
    let theXmlHttpRequest = new XMLHttpRequest();

    theXmlHttpRequest.onreadystatechange = function () {
        if (this.readyState === 4 && this.status === 200) {
            let itemStateInputs = document.querySelectorAll('input[name="itemState"]');
            if(itemStateInputs[itemIndex]) {
                itemStateInputs[itemIndex].value = itemState;
            }
        }
    };

    theXmlHttpRequest.open('PUT', '/todoapi/lists/' + listId + '/items/' + itemId, true);
    theXmlHttpRequest.setRequestHeader("Content-Type", "application/json");

    const authHeader = getAuthHeaderWithBearerToken();
    if (authHeader !== "") {
        theXmlHttpRequest.setRequestHeader("Authorization", authHeader);
    }

    theXmlHttpRequest.send(jsonDataString);
}

//-----------------------------------------------------------------------------------------

function createListItemTableWithListItems(listItems) {
    let tableHTML = "<table class='center'>"
        + "<tr>"
        + "<th>Complete</th>"
        + "<th>Item Name</th>"
        + "<th>Description</th>"
        + "<th>State</th>"
        + "<th>Actions</th>"
        + "</tr>";

    let i = 0;
    for (i = 0; i < listItems.length; i++) {
        let isChecked = (listItems[i].state === ITEM_STATE_COMPLETE) ? 'checked' : '';
        
        tableHTML 
            += '<tr>'
            + "<td><input type='checkbox' name='itemCheckbox' onclick='updateStateForItemAtIndex(" + i + ")' " + isChecked + "></td>"
            + "<td><input type='text' name='itemName' value='" + listItems[i].name + "'></td>"
            + "<td><input type='text' name='itemDescription' value='" + listItems[i].description + "'></td>"
            + "<td><input type='text' name='itemState' onblur='updateItemStateTextAtIndex(" + i + ")' value='" + listItems[i].state + "'></td>"
            + "<td>"
            + "<button onclick='saveListItemAtIndex(" + i + ")'>Save</button>"
            + "<button onclick='deleteListItemAtIndex(" + i + ")'>Delete</button>"
            + "<input type='hidden' name='itemId' value='" + listItems[i].id + "'>"
            + "</td>"
            + '</tr>';
    }

    tableHTML
        += '<tr>'
        + "<td> <input type='checkbox' name='itemCheckbox'></td>"
        + "<td> <input type='text' name='itemName' value=''></td>"
        + "<td> <input type='text' name='itemDescription' value=''></td>"
        + "<td> <input type='text' name='itemState' value=''></td>"
        + "<td>"
        + "<button onclick='addListItemAtIndex(" + i + ")'>Add</button>"
        + "</td>"
        + '</tr>';

    tableHTML += "</table>";
    document.getElementById("div-todo-list-item-table").innerHTML = tableHTML;
}

//-----------------------------------------------------------------------------------------

function saveListItemAtIndex(itemIndex) {
    let itemIdInputs = document.querySelectorAll('input[name="itemId"]');
    let itemNameInputs = document.querySelectorAll('input[name="itemName"]');
    let itemDescriptionInputs = document.querySelectorAll('input[name="itemDescription"]');
    let itemStateInputs = document.querySelectorAll('input[name="itemState"]');

    let itemId = itemIdInputs[itemIndex].value;
    let itemName = itemNameInputs[itemIndex].value;
    let itemDescription = itemDescriptionInputs[itemIndex].value;
    let itemState = itemStateInputs[itemIndex].value;

    let jsonDataString = JSON.stringify({
        "name": itemName,
        "description": itemDescription,
        "state": itemState
    });

    let theXmlHttpRequest = new XMLHttpRequest();
    theXmlHttpRequest.onreadystatechange = function() {
        if (this.readyState === 4 && this.status === 200) {
            DisplayListItemTable(); 
        }
    };

    theXmlHttpRequest.open('PUT', '/todoapi/lists/' + listId + '/items/' + itemId, true);
    theXmlHttpRequest.setRequestHeader("Content-Type", "application/json");

    const authHeader = getAuthHeaderWithBearerToken();
    if (authHeader !== "") {
        theXmlHttpRequest.setRequestHeader("Authorization", authHeader);
    }

    theXmlHttpRequest.send(jsonDataString); 
}

function deleteListItemAtIndex(itemIndex) {
    let itemIdInputs = document.querySelectorAll('input[name="itemId"]');
    let itemId = itemIdInputs[itemIndex].value;

    let theXmlHttpRequest = new XMLHttpRequest();
    theXmlHttpRequest.onreadystatechange = function() {
        if (this.readyState === 4 && this.status === 200) {
            DisplayListItemTable(); 
        }
    };

    theXmlHttpRequest.open('DELETE', '/todoapi/lists/' + listId + '/items/' + itemId, true);
    
    // AUTHENTICATION
    const authHeader = getAuthHeaderWithBearerToken();
    if (authHeader !== "") {
        theXmlHttpRequest.setRequestHeader("Authorization", authHeader);
    }

    theXmlHttpRequest.send();
}

//-----------------------------------------------------------------------------------------

document.onreadystatechange = function () {
    if (document.readyState === "complete") {
        let listNameElement = document.getElementById("listName");
        if(listNameElement) listNameElement.value = listName;
        
        DisplayListItemTable();

        let xmlhttp = new XMLHttpRequest();
        xmlhttp.onreadystatechange = function () {
            if (this.readyState === 4 && this.status === 200) {
                let response = JSON.parse(this.responseText);
                if (response.list && listNameElement) {
                    listNameElement.value = response.list.name;
                }
            }
        };
        xmlhttp.open("GET", "/todoapi/lists/" + listId, true);
        
        // AUTHENTICATION
        const authHeader = getAuthHeaderWithBearerToken();
        if (authHeader !== "") {
            xmlhttp.setRequestHeader("Authorization", authHeader);
        }

        xmlhttp.send();
    }
};

//-----------------------------------------------------------------------------------------

function addListItemAtIndex(itemIndex) {
    let itemNameInputs = document.querySelectorAll('input[name="itemName"]');
    let itemDescriptionInputs = document.querySelectorAll('input[name="itemDescription"]');
    let itemStateInputs = document.querySelectorAll('input[name="itemState"]');

    let itemName = itemNameInputs[itemIndex].value;
    let itemDescription = itemDescriptionInputs[itemIndex].value;
    
    let itemState = itemStateInputs[itemIndex].value;
    if (itemState === '') {
        itemState = ITEM_STATE_IN_PROGRESS;
    }

    let jsonDataString = JSON.stringify({
        "name": itemName,
        "description": itemDescription,
        "state": itemState
    });

    let theXmlHttpRequest = new XMLHttpRequest();
    theXmlHttpRequest.onreadystatechange = function() {
        if (this.readyState === 4 && this.status === 201) {
            console.log("Created Successfully");
            DisplayListItemTable(); 
        } else if (this.readyState === 4) {
            console.log("Update error status = " + this.statusText);
            console.log("Error response text " + this.responseText);
        }
    };

    theXmlHttpRequest.open('POST', '/todoapi/lists/' + listId + '/items', true);
    theXmlHttpRequest.setRequestHeader("Content-Type", "application/json");

    const authHeader = getAuthHeaderWithBearerToken();
    if (authHeader !== "") {
        theXmlHttpRequest.setRequestHeader("Authorization", authHeader);
    }

    theXmlHttpRequest.send(jsonDataString); 
}

//-----------------------------------------------------------------------------------------

function updateList() {
    let listNameValue = document.getElementById("listName").value;
    let jsonData = JSON.stringify({ "name": listNameValue });

    let xmlhttp = new XMLHttpRequest();
    xmlhttp.onreadystatechange = function () {
        if (this.readyState === 4 && this.status === 200) {
            window.location.href = "list-list.html";
        }
    };
    xmlhttp.open("PUT", "/todoapi/lists/" + listId, true);
    xmlhttp.setRequestHeader("Content-Type", "application/json");

    // AUTHENTICATION
    const authHeader = getAuthHeaderWithBearerToken();
    if (authHeader !== "") {
        xmlhttp.setRequestHeader("Authorization", authHeader);
    }

    xmlhttp.send(jsonData);
}

function goToLists() {
    window.location.href = "list-list.html";
}

function deleteList() {
    let xmlhttp = new XMLHttpRequest();
    xmlhttp.onreadystatechange = function () {
        if (this.readyState === 4 && this.status === 200) {
            window.location.href = "list-list.html";
        }
    };
    xmlhttp.open("DELETE", "/todoapi/lists/" + listId, true);
    
    // AUTHENTICATION
    const authHeader = getAuthHeaderWithBearerToken();
    if (authHeader !== "") {
        xmlhttp.setRequestHeader("Authorization", authHeader);
    }

    xmlhttp.send();
}