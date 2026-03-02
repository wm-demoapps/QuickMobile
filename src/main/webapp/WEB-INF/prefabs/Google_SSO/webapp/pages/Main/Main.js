/*
 * Use App.getDependency for Dependency Injection
 * eg: var DialogService = App.getDependency('DialogService');
 */

/*
 * This function will be invoked when any of this prefab's property is changed
 * @key: property name
 * @newVal: new value of the property
 * @oldVal: old value of the property
 */
Prefab.onPropertyChange = function (key, newVal, oldVal) {
    /*
    switch (key) {
        case "prop1":
            // do something with newVal for property 'prop1'
            break;
        case "prop2":
            // do something with newVal for property 'prop2'
            break;
    }
    */
};

// function handleCredentialResponse(response) {
//     var tokens = response.credential.split(".");
//     //payload has the basic profile info
//     var payload = JSON.parse(atob(tokens[1]));
//     Prefab.usergmailinfo = payload;
//     Prefab.onSingin({}, payload);
// }

// Prefab.onReady = function () {
//     // this method will be triggered post initialization of the prefab.
//     //google.accounts.id.disableAutoSelect();
//     google.accounts.id.initialize({
//         client_id: Prefab.googleclientid,
//         callback: handleCredentialResponse,
//         auto_select: false,
//         cancel_on_tap_outside: true,
//         context: "signin",
//         ux_mode: "popup"

//     });
//     //google.accounts.id.disableAutoSelect();
//     google.accounts.id.renderButton(
//         document.getElementById("buttonDiv"), {
//         type: "standard",
//         theme: "outline",
//         size: "large",
//         text: "signin_with",
//         logo_alignment: "left"
//     } // customization attributes
//     );
//     // google.accounts.id.prompt();
// };
// 1. Create a reusable function for rendering the button




function renderSignInButton() {
    google.accounts.id.renderButton(
        document.getElementById("buttonDiv"),
        {
            type: "standard",
            theme: "outline",
            size: "large",
            text: "signin_with", // Sets the button text to "Sign in with Google"
            logo_alignment: "left"
        }
    );
}


function handleCredentialResponse(response) {
    var tokens = response.credential.split(".");
    var payload = JSON.parse(atob(tokens[1]));
    Prefab.usergmailinfo = payload;
    Prefab.onSingin({}, payload);
}


Prefab.onReady = function () {
    google.accounts.id.initialize({
        client_id: Prefab.googleclientid,
        callback: handleCredentialResponse,
        auto_select: false,
        cancel_on_tap_outside: true,
        context: "signin",
        ux_mode: "popup"
    });
    renderSignInButton(); // Initial render
};

/*
 * Google sign in method
 */
Prefab.googleSignIn = function () {
    // this method will be triggered post initialization of the prefab.
    google.accounts.id.prompt();
};

/*
 * To render button
 */
Prefab.renderButton = function () {
    google.accounts.id.disableAutoSelect();
    setTimeout(() => {
        renderSignInButton();
    }, 100);
};
