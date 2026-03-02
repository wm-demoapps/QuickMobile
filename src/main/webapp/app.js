App.onAppVariablesReady = function () {
    App.getOrCreateClientId();
    var loggedInUser = App.Variables.loggedInUser;

    if (loggedInUser && loggedInUser.dataSet && loggedInUser.dataSet.id) {

        App.Variables.stvUserInfo.dataSet.name = loggedInUser.dataSet.username || loggedInUser.dataSet.name || '',
            App.Variables.stvUserInfo.dataSet.id = loggedInUser.dataSet.id

    } else {
        var clientId = document.cookie.split('; ')
            .find(function (row) { return row.startsWith('clientId='); });


        App.Variables.stvUserInfo.dataSet.name = 'guest',
            App.Variables.stvUserInfo.dataSet.id = clientId ? clientId.split('=')[1] : ''

    }
    debugger;

};

App.onPageReady = function () {
    /*
     * NOTE:
     * On re-login after session timeout:
     * if the same user logs in(through login dialog), app will retain its state
     * if a different user logs in, app will be reloaded and user is redirected to respective landing page configured in Security.
     */
    //App.Variables.wsGetCartByUserId.invoke();
};

App.generateRandomClientId = function () {
    return Math.floor(Math.random() * (99999999 - 10000000 + 1)) + 10000000;
};

App.setCookie = function (name, value) {
    var expires = "";
    var date = new Date();
    date.setTime(date.getTime() + (365 * 24 * 60 * 60 * 1000));
    expires = "; expires=" + date.toUTCString();
    document.cookie = name + "=" + (value || "") + expires + "; path=/";
};

App.getCookie = function (name) {
    var nameEQ = name + "=";
    var ca = document.cookie.split(';');
    for (var i = 0; i < ca.length; i++) {
        var c = ca[i];
        while (c.charAt(0) === ' ') {
            c = c.substring(1, c.length);
        }
        if (c.indexOf(nameEQ) === 0) {
            return c.substring(nameEQ.length, c.length);
        }
    }
    return null;
};

App.getOrCreateClientId = function () {
    var existingClientId = App.getCookie('clientId');

    if (existingClientId) {
        console.log('Existing clientId found:', existingClientId);
        return existingClientId;
    }

    var randomClientId = App.generateRandomClientId();
    var clientIdString = randomClientId.toString();

    App.setCookie('clientId', clientIdString);
    console.log('New clientId created:', clientIdString);

    return clientIdString;
};

App.generateOTP = function (length) {
    if (!(length > 0)) return '';
    let otp = '' + (Math.floor(Math.random() * 9) + 1);
    for (let i = 1; i < length; i++) {
        otp += Math.floor(Math.random() * 10);
    }
    return otp;
};

App.wsGetCartByUserIdonBeforeUpdate = function (variable, inputData, options) {
    debugger;
    var userInfo = App.getLoggedInUserInfo();
    inputData.userId = userInfo.id;

    // App.getUserInfo = function () {
    //     var loggedInUser = App.Variables.loggedInUser;

    //     if (loggedInUser && loggedInUser.dataSet && loggedInUser.dataSet.id) {
    //         return {
    //             name: loggedInUser.dataSet.username || loggedInUser.dataSet.name || '',
    //             id: loggedInUser.dataSet.id
    //         };
    //     } else {
    //         var clientId = document.cookie.split('; ')
    //             .find(function (row) { return row.startsWith('clientId='); });

    //         return {
    //             name: 'guest',
    //             id: clientId ? clientId.split('=')[1] : ''
    //         };
    //     }
    // }
};

App.wsGetCartByUserIdonSuccess = function (variable, data) {
    if (data?.data?.[0]?.id) {
        App.Variables.stvShoppingCartID.dataSet.dataValue = data.data[0].id;
        App.Variables.stvCartItems.dataSet = data.data[0].cartItem;
        debugger;

        var loggedInUser = App.Variables.loggedInUser;

        if (loggedInUser && loggedInUser.dataSet && loggedInUser.dataSet.id) {

            //call update
            App.Variables.stvUpdateCartWithUserLogin.dataSet = data.data[0];
            // App.Variables.wsUpdateCartWithLoggedUser.invoke();

        }
    }
};

App.wsUpdateCartWithLoggedUseronBeforeUpdate = function (variable, inputData, options) {
    debugger;
    //Update User data
    inputData.RequestBody[0].relatedParty[0].partyOrPartyRole.id = App.Variables.stvUserInfo.dataSet.id;
    inputData.RequestBody[0].relatedParty[0].partyOrPartyRole.name = App.Variables.stvUserInfo.dataSet.name;
    // App.Variables.stvUpdateCartWithUserLogin.dataSet.cartItem.map(function (item) {
    //     product.relatedParty[0].partyOrPartyRole.id = App.Variables.stvUserInfo.dataSet.id;
    //     App.Variables.stvUpdateCartWithUserLogin.dataSet.product.relatedParty[0].partyOrPartyRole.name = App.Variables.stvUserInfo.dataSet.name;
    // });

    // //Update User data
    // App.Variables.stvUpdateCartWithUserLogin.dataSet.relatedParty[0].partyOrPartyRole.id = App.Variables.stvUserInfo.dataSet.id;
    // App.Variables.stvUpdateCartWithUserLogin.dataSet.relatedParty[0].partyOrPartyRole.name = App.Variables.stvUserInfo.dataSet.name;
    // inputData.RequestBody = App.Variables.stvUpdateCartWithUserLogin.dataSet;

    //return false;

};

App.wsUpdateCartWithLoggedUseronSuccess = function (variable, data) {
    debugger;
    App.Variables.wsGetCartByUserId.dataSet.data[0] = data[0];
};

// ===== CONSOLIDATED UTILITY FUNCTIONS =====

/**
 * Get logged-in user information or guest client ID
 * Consolidated from: ShoppingCart, Dashboard, ShopPlans, DeviceDetails pages
 * @returns {Object} User info with name and id properties
 */
App.getLoggedInUserInfo = function () {
    var loggedInUser = App.Variables.loggedInUser;

    if (loggedInUser && loggedInUser.dataSet && loggedInUser.dataSet.id) {
        return {
            name: loggedInUser.dataSet.username || loggedInUser.dataSet.name || '',
            id: loggedInUser.dataSet.id
        };
    } else {
        var clientId = document.cookie.split('; ')
            .find(function (row) { return row.startsWith('clientId='); });

        return {
            name: 'guest',
            id: clientId ? clientId.split('=')[1] : ''
        };
    }
};

/**
 * Convert plan characteristics from API format to cart format
 * Consolidated from: ShoppingCart, Dashboard, ShopPlans pages
 * @param {Object} item - Plan item from API with prodSpecCharValueUse array
 * @returns {Array} Formatted characteristics array for cart
 */
App.convertPlanCharacteristics = function (item) {
    var characteristics = [];

    if (item && item.prodSpecCharValueUse && Array.isArray(item.prodSpecCharValueUse)) {
        characteristics = item.prodSpecCharValueUse.map(function (charItem) {
            var value = '';

            if (charItem.productSpecCharacteristicValue &&
                charItem.productSpecCharacteristicValue.length > 0 &&
                charItem.productSpecCharacteristicValue[0].value) {
                value = charItem.productSpecCharacteristicValue[0].value;
            }

            return {
                "name": charItem.name || '',
                "valueType": "string",
                "value": value,
                "@type": "StringCharacteristic"
            };
        });
    }

    return characteristics;
};

/**
 * Calculate total cart price from cart items
 * Consolidated from: ShoppingCart, Dashboard, ShopPlans pages
 * @param {Array} cartItems - Array of cart items with itemTotalPrice
 * @returns {Array} Cart total price array in standard format
 */
App.calculateCartTotal = function (cartItems) {
    var calculatedTotal = 0;
    var currency = "INR";

    if (!cartItems || !Array.isArray(cartItems) || cartItems.length === 0) {
        return [{
            "@type": "CartPrice",
            "price": {
                "@type": "Price",
                "taxIncludedAmount": {
                    "unit": currency,
                    "value": 0
                },
                "dutyFreeAmount": {
                    "unit": currency,
                    "value": 0
                }
            },
            "priceType": "recurring",
            "description": "recurring",
            "recurringChargePeriod": "month"
        }];
    }

    cartItems.forEach(function (item) {
        if (item.itemTotalPrice && Array.isArray(item.itemTotalPrice) && item.itemTotalPrice.length > 0) {
            var itemTotal = item.itemTotalPrice[0];
            if (itemTotal.taxIncludedAmount && itemTotal.taxIncludedAmount.value) {
                calculatedTotal += parseFloat(itemTotal.taxIncludedAmount.value) || 0;
                if (itemTotal.taxIncludedAmount.unit) {
                    currency = itemTotal.taxIncludedAmount.unit;
                }
            }
        }
    });

    return [{
        "@type": "CartPrice",
        "price": {
            "@type": "Price",
            "taxIncludedAmount": {
                "unit": currency,
                "value": calculatedTotal
            },
            "dutyFreeAmount": {
                "unit": currency,
                "value": calculatedTotal
            }
        },
        "priceType": "recurring",
        "description": "recurring",
        "recurringChargePeriod": "month"
    }];
};
App.logoutActiononSuccess = function (variable, data) {
    App.Variables.wsGetCartByUserId.dataSet.data[0] = {};
    App.Variables.stvShoppingCartID.dataSet.dataValue = '';
    App.Actions.goToPage_Dashboard.invoke();
};
