/*
 * Use App.getDependency for Dependency Injection
 * eg: var DialogService = App.getDependency('DialogService');
 */

/* perform any action on widgets/variables within this block */
Page.onReady = function () {
    /*
     * variables can be accessed through 'Page.Variables' property here
     * e.g. to get dataSet in a staticVariable named 'loggedInUser' use following script
     * Page.Variables.loggedInUser.getData()
     *
     * widgets can be accessed through 'Page.Widgets' property here
     * e.g. to get value of text widget named 'username' use following script
     * 'Page.Widgets.username.datavalue'
     */
};

// App.getOrCreateClientId = function () {
//     var existingClientId = App.getDependency('$cookies').get('client_id');

//     if (existingClientId) {
//         return existingClientId;
//     }

//     var randomClientId = Math.floor(Math.random() * (99999999 - 10000000 + 1)) + 10000000;
//     var clientIdString = randomClientId.toString();

//     var maxAge = 365 * 24 * 60 * 60 * 1000;
//     var expiryDate = new Date();
//     expiryDate.setTime(expiryDate.getTime() + maxAge);

//     App.getDependency('$cookies').put('client_id', clientIdString, {
//         expires: expiryDate
//     });

//     return clientIdString;
// };
