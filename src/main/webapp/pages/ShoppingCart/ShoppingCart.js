/*
* Use App.getDependency for Dependency Injection
* eg: var DialogService = App.getDependency('DialogService');
*/

/* perform any action on widgets/variables within this block */

Page.isBringYourPhone = false;
Page.isCompatibilityCheck = false;
Page.isSimChecked = false;
Page.isNumberCheckRequired = false;
Page.isNumberVerified = false;
Page.isEnableButton = false;
Page.showSimSelection = false;



Page.onReady = function () {

    let data = App.Variables.wsGetCartByUserId.dataSet;
    debugger;


    var processedItems = [];

    // Validate response data
    if (!data || !data.data) {
        App.Actions.goToPage_Dashboard.invoke();
        return;
    }

    // Loop through each shopping cart
    // data.data.forEach(function (cart) {

    var cart = data.data[0];
    var shoppingCartId = cart.id;

    // Check if cart has items
    if (!cart.cartItem || !cart.cartItem.length) {
        App.Actions.goToPage_Dashboard.invoke();
        return;
    }

    // Process each cart item
    cart.cartItem.forEach(function (item) {
        // Extract product and offering names (lowercase for comparison)
        var productName = item.product && item.product.name ? item.product.name.toLowerCase() : '';
        var offeringName = item.productOffering && item.productOffering.name ? item.productOffering.name.toLowerCase() : '';
        var categoryName = '';

        // Extract category name if available
        if (item.productOffering && item.productOffering.category && item.productOffering.category.length > 0) {
            categoryName = item.productOffering.category[0].name ? item.productOffering.category[0].name.toLowerCase() : '';
        }

        // Skip add-ons and accessories
        if (
            categoryName.indexOf('add-on') !== -1 ||
            categoryName.indexOf('addon') !== -1 ||
            categoryName.indexOf('accessory') !== -1 ||
            categoryName.indexOf('accessories') !== -1
        ) {
            return;
        }

        // Determine item type
        let itemType = '';
        if (offeringName.indexOf('month') !== -1 || offeringName.indexOf('unlimited') !== -1 || offeringName.indexOf('Unlimited-Basic') !== -1 || offeringName.indexOf('basic') !== -1 || offeringName.indexOf('lite') !== -1 || offeringName.indexOf('plus') !== -1) {
            itemType = 'plan';
        } else if (productName.indexOf('sim') !== -1) {
            itemType = 'sim';
        } else {
            itemType = 'mobile';
        }

        // Extract price
        let price = null;

        if (item.itemPrice && item.itemPrice.length > 0) {
            const priceItem = item.itemPrice[0];

            if (
                priceItem.price &&
                priceItem.price.taxIncludedAmount &&
                priceItem.price.taxIncludedAmount.value != null
            ) {
                price = priceItem.price.taxIncludedAmount.value;
            } else if (
                priceItem.taxIncludedAmount &&
                priceItem.taxIncludedAmount.value != null
            ) {
                price = priceItem.taxIncludedAmount.value;
            }
        }

        debugger;
        // Extract image URL
        let imageUrl = '';
        if (
            item.productOffering &&
            item.productOffering.attachment &&
            item.productOffering.attachment.length > 0
        ) {
            var attachment = _.find(item.productOffering.attachment, function (att) {
                return att.name && att.name.toLowerCase().indexOf('productimage') !== -1;
            });

            if (attachment && attachment.href) {
                imageUrl = attachment.href;
            } else if (item.productOffering.attachment[0].href) {
                imageUrl = item.productOffering.attachment[0].href;
            }
        }

        // Add item
        processedItems.push({
            name: item.product.name,
            cartid: shoppingCartId,
            price: price,
            image: imageUrl,
            type: itemType
        });
    });
    // });

    // 🔹 Remove duplicates by name + type (IMPORTANT FIX)
    // processedItems = Array.from(
    //     new Map(
    //         processedItems.map(item => [item.name + "_" + item.type, item])
    //     ).values()
    // );

    // Store all processed items
    Page.Variables.stvShoppingCartList.dataSet = processedItems;
    Page.cartItems(processedItems);

};





Page.cartItems = function (processedItems) {


    if (!processedItems || !processedItems.length) {
        Page.Variables.stvDeviceChargesList.dataSet = [];
        Page.Variables.stvDevicePlansList.dataSet = [];
        Page.stvOverallTotal = 0;
        return;
    }

    // -------- Filter SIM + Mobile --------
    var deviceList = processedItems.filter(function (item) {
        return item.type === "sim" || item.type === "mobile";
    }).map(function (item) {
        if (!item.image || item.image.trim() === "") {
            item.image = "https://wm-ps-projects.s3.amazonaws.com/WaveXD/QuickMobile_New/Cart_mobile_icon.svg";
        }
        return item;
    });

    // Add Taxes row for devices
    if (deviceList.length > 0) {

        var lastDevice = deviceList[deviceList.length - 1];
        deviceList.push({
            name: "Taxes and fees",
            cartid: lastDevice.cartid,
            price: 0,
            image: "",
            type: "add"
        });

    }
    Page.Variables.stvDeviceChargesList.dataSet = deviceList;


    // -------- Filter Plans --------
    var planList = processedItems
        .filter(function (item) {
            return item.type === "plan";
        })
        .map(function (item) {
            item.image = "https://wm-ps-projects.s3.amazonaws.com/WaveXD/QuickMobile_New/Cart_plan_icon.svg";
            return item;
        });

    // Add Taxes row for plans
    if (planList.length > 0) {
        var lastPlan = planList[planList.length - 1];
        planList.push({
            name: "Taxes and fees",
            cartid: lastPlan.cartid,
            price: 0,
            image: "",
            type: "add"
        });
    }
    Page.Variables.stvDevicePlansList.dataSet = planList;


    // --------  one-Time Charges --------
    var oneTimeCharges = [];

    oneTimeCharges.push({
        name: "Shipping cost",
        cartid: 0,
        price: 5,
        image: "",
        type: "onetime"
    });

    Page.Variables.stvOneTimeChargesList.dataSet = oneTimeCharges;


    var itemsTotal = processedItems.reduce(function (sum, item) {
        return sum + (item.price || 0);
    }, 0);

    var oneTimeChargesTotal = oneTimeCharges.reduce(function (sum, item) {
        return sum + (item.price || 0);
    }, 0);

    // -------- Overall Total --------
    Page.stvOverallTotal = itemsTotal + oneTimeChargesTotal;


    checkWorkflow();
}

/**
 * Helper function: Converts plan name with month duration to days
 * Extracts month number from plan name (e.g., "5GB-3month" -> "90 Days")
 * @param {string} planName - The plan name containing month duration
 * @returns {string} Formatted string like "90 Days"
 */
Page.convertMonthsToDays = function (planName) {
    if (!planName) {
        return '30 Days';
    }

    // Extract month number from various formats:
    // "5GB-3month", "5GB/3mon", "3month", "3months", "3-month"
    var monthMatch = planName.match(/(\d+)\s*-?\s*month/i);

    if (monthMatch && monthMatch[1]) {
        var months = parseInt(monthMatch[1], 10);
        var days = months * 30;
        return days + ' Days';
    }

    // If no month pattern found, return default
    return '30 Days';
};

/**
 * NEW: Add Now button click handler - Adapted from ShopPlans page
 * Implements cart logic: adds first plan from getPlansServiceVar to existing cart or creates new cart
 * @param {Object} $event - The click event
 * @param {Object} widget - The button widget
 */
Page.buttonAddNowClick = function ($event, widget) {
    // Get first plan from getPlansServiceVar
    var plansData = Page.Variables.getPlansServiceVar.getData();

    if (!plansData || !plansData.data || !Array.isArray(plansData.data) || plansData.data.length === 0) {
        console.log('No plans available from getPlansServiceVar');
        return;
    }

    var item = plansData.data[0]; // Get first object from dataset

    console.log('Add Now clicked for first plan:', item.name);

    // Get current cart data
    var cartData = App.Variables.wsGetCartByUserId.dataSet.data[0];
    var hasCart = cartData && cartData.id ? cartData.id : "";

    // Get logged-in user info using App-level function
    Page.loggedInUser = App.getLoggedInUserInfo();

    if (hasCart) {
        // CART EXISTS - UPDATE LOGIC (adapted from ShopPlans)
        var cartId = cartData && cartData.id ? cartData.id : "";
        var productOfferingPrice = item.productOfferingPrice && item.productOfferingPrice.length > 0 ? item.productOfferingPrice[0] : null;
        var itemTerm = item.itemTerm || [];

        var itemPrice = [];
        var itemTotalPrice = [];


        if (productOfferingPrice) {
            var priceDetail = {
                "@type": "ProductPriceValue",
                "priceType": productOfferingPrice.priceType || "",
                "recurringChargePeriod": productOfferingPrice.recurringChargePeriod || "",
                "price": {
                    "@type": "Price",
                    "taxIncludedAmount": {
                        "unit": productOfferingPrice.price?.unit || "USD",
                        "value": productOfferingPrice.price?.value || 0
                    },
                    "dutyFreeAmount": {
                        "unit": productOfferingPrice.price?.unit || "USD",
                        "value": productOfferingPrice.price?.value || 0
                    }
                },
                "productOfferingPrice": {
                    "id": productOfferingPrice.id || "",
                    "name": productOfferingPrice.name || "",
                    "@type": "ProductOfferingPriceRef"
                }
            };
            itemPrice.push(priceDetail);
            itemTotalPrice.push(priceDetail);
        }

        var cartItem = {
            "product": {
                "@type": "Product",
                "name": item.name,
                "productCharacteristic": App.convertPlanCharacteristics(item),
                "relatedParty": [
                    {
                        "role": "Customer",
                        "@type": "RelatedPartyOrPartyRole",
                        "partyOrPartyRole": {
                            "id": Page.loggedInUser.id,
                            "name": Page.loggedInUser.name,
                            "@type": "PartyRoleRef",
                            "@referredType": "Customer"
                        }
                    }
                ]
            },
            "productOffering": {
                "@type": "ProductOfferingRef",
                "name": item.name,
                "id": item.id
            },
            "category": [{ name: "Data Plans", id: "dataplans" }],
            "quantity": "1",
            "action": "add",
            "status": "active",
            "itemPrice": itemPrice,
            "itemTotalPrice": itemTotalPrice,
            "itemTerm": itemTerm,
            "note": []
        };

        // Retrieve complete cart data
        var fullCartData = cartData;
        var updatePayload;
        var originalCartItems = cartData.cartItem || [];

        // Filter out items with recurring prices (keep only one plan at a time)
        var filteredCartItems = _.filter(originalCartItems, function (cartItemObj) {
            var hasDataPlansCategory = _.some(cartItemObj.category || [], function (cat) {
                return cat.id === 'dataplans';
            });
            return !hasDataPlansCategory;
        });

        // Build final cart items array
        var finalCartItems = filteredCartItems ? [...filteredCartItems, cartItem] : [cartItem];

        // Calculate cartTotalPrice from all items using App-level function
        var calculatedCartTotalPrice = App.calculateCartTotal(finalCartItems);

        if (fullCartData && fullCartData.id) {
            // Build complete payload with all required fields
            updatePayload = {
                "@type": fullCartData["@type"] || "ShoppingCart",
                "id": fullCartData.id,
                "name": fullCartData.name,
                "description": fullCartData.description,
                "href": fullCartData.href,
                "creationDate": fullCartData.creationDate,
                "updateDate": new Date().toISOString(),
                "status": fullCartData.status || "inPreparation",
                "validFor": fullCartData.validFor,
                "cartTotalPrice": calculatedCartTotalPrice,
                "relatedParty": fullCartData.relatedParty || [],
                "cartItem": finalCartItems
            };
        } else {
            // Fallback to partial payload if full data not available
            updatePayload = {
                "cartItem": [cartItem]
            };
        }

        Page.Variables.sv_updateCart.setInput({
            "shoppingCartId": fullCartData.id,
            "RequestBody": updatePayload
        });
        Page.Variables.sv_updateCart.invoke();
    } else {
        // NO CART EXISTS - CREATE NEW CART (would need cartAPI variable - not implemented in ShoppingCart page)
        console.log('Cart creation not implemented in ShoppingCart page. Please add items from ShopPlans page first.');
    }
};

/**
 * Error handler for brands API call
 */
Page.wsGetBrandsonError = function (variable, data) {

};

/**
 * Success callback for getting brands
 * Removes duplicate brand names (case-insensitive) and stores in stvBrands variable
 */
Page.wsGetBrandsonSuccess = function (variable, data) {
    // Remove duplicate brands by converting brandName to lowercase and using Map
    data.brands = [...new Map(
        data.brands.map(b => [b.brandName.toLowerCase(), b])
    ).values()];
    Page.Variables.stvBrands.dataSet = data.brands;
};

Page.select2Change = function ($event, widget, newVal, oldVal) {
    // Store selected brand name and fetch mobiles for that brand
    Page.selectedMobile = newVal.brandName;
    Page.Variables.wsGetMobilesByBrand.invoke();
};

Page.wsGetMobilesByBrandonBeforeUpdate = function (variable, inputData, options) {
    // Set the brand name before making the API call
    inputData.brandName = Page.selectedMobile;
};

Page.wsGetMobilesByBrandonError = function (variable, data) {

};

Page.wsGetMobilesByBrandonSuccess = function (variable, data) {

};

Page.cartItems = function (processedItems) {

    if (!processedItems || !processedItems.length) {
        Page.Variables.stvDeviceChargesList.dataSet = [];
        Page.Variables.stvDevicePlansList.dataSet = [];
        Page.stvOverallTotal = 0;

        return;
    }


    // -------- Filter SIM + Mobile --------
    var deviceList = processedItems.filter(function (item) {
        return item.type === "sim" || item.type === "mobile";
    }).map(function (item) {
        if (!item.image || item.image.trim() === "") {
            item.image = "https://wm-ps-projects.s3.amazonaws.com/WaveXD/QuickMobile_New/Cart_mobile_icon.svg";
        }
        return item;
    });

    // Add Taxes row for devices
    if (deviceList.length > 0) {
        var lastDevice = deviceList[deviceList.length - 1];
        deviceList.push({
            name: "Taxes and fees",
            cartid: lastDevice.cartid,
            price: 0,
            image: "",
            type: "add"
        });
    }

    Page.Variables.stvDeviceChargesList.dataSet = deviceList;

    if (Page.Variables.stvDeviceChargesList.dataSet.length > 0) {
        Page.isCompatibilityCheck = true;

    }


    // -------- Filter Plans --------
    var planList = processedItems
        .filter(function (item) {
            return item.type === "plan";
        })
        .map(function (item) {
            item.image = "https://wm-ps-projects.s3.amazonaws.com/WaveXD/QuickMobile_New/Cart_plan_icon.svg";
            return item;
        });

    // Add Taxes row for plans
    if (planList.length > 0) {
        var lastPlan = planList[planList.length - 1];
        planList.push({
            name: "Taxes and fees",
            cartid: lastPlan.cartid,
            price: 0,
            image: "",
            type: "add"
        });
    }
    Page.Variables.stvDevicePlansList.dataSet = planList;


    // --------  one-Time Charges --------
    var oneTimeCharges = [];

    oneTimeCharges.push({
        name: "Shipping cost",
        cartid: 0,
        price: 5,
        image: "",
        type: "onetime"
    });

    Page.Variables.stvOneTimeChargesList.dataSet = oneTimeCharges;


    var itemsTotal = processedItems.reduce(function (sum, item) {
        return sum + (item.price || 0);
    }, 0);

    var oneTimeChargesTotal = oneTimeCharges.reduce(function (sum, item) {
        return sum + (item.price || 0);
    }, 0);

    // -------- Overall Total --------
    Page.stvOverallTotal = itemsTotal + oneTimeChargesTotal;




};



Page.wsChechIMEINumberonBeforeUpdate = function (variable, inputData, options) {

};

Page.wsChechIMEINumberonError = function (variable, data) {

};

Page.wsChechIMEINumberonSuccess = function (variable, data) {
    Page.isCompatibilityCheck = true;

    Page.Widgets.buttonCheck.caption = "Verified";

    checkWorkflow();
};

Page.wsChechMobileNumberonBeforeUpdate = function (variable, inputData, options) {

};

Page.wsChechMobileNumberonError = function (variable, data) {

};

Page.wsChechMobileNumberonSuccess = function (variable, data) {
    // Show success message container when mobile number is verified


    Page.Widgets.containerNumberCheckSuccess.show = true;

    Page.isNumberVerified = true;
    checkWorkflow();




};

/**
 * Restricts input to numbers only and handles auto-focus to next/previous fields
 * @param {Event} $event - Keyboard event
 * @param {Object} widget - Current widget object
 * @param {number} maxLength - Maximum allowed length for this field
 * @param {string} nextWidget - Name of next widget to focus (optional)
 * @param {string} prevWidget - Name of previous widget to focus on backspace (optional)
 */
function restrictNumberInput($event, widget, maxLength, nextWidget = null, prevWidget = null) {
    const key = $event.key;
    const isDigit = /^\d$/.test(key); // Check if key is a digit (0-9)
    const isBackspace = key === 'Backspace';

    // Get current value without commas
    const raw = (widget.displayValue ?? "").replace(/,/g, "");

    // Prevent input if max length reached and user is typing a digit
    if (raw.length >= maxLength && isDigit) $event.preventDefault();

    // Use setTimeout to ensure value is updated before checking length
    setTimeout(() => {
        const val = (widget.datavalue ?? "").toString();
        widget.displayValue = val;

        // Auto-focus to next field when max length is reached
        if (val.length === maxLength && isDigit && nextWidget) {
            Page.Widgets[nextWidget]?.focus?.();
        }
        // Auto-focus to previous field when backspace is pressed on empty field
        else if (!val && isBackspace && prevWidget) {
            Page.Widgets[prevWidget]?.focus?.();
        }
    }, 0);
}



// Phone number part 1 (first 3 digits) keydown handler
Page.mobpart1number1Keydown = function ($event, widget) {
    restrictNumberInput($event, widget, 3, 'mobpart2number2', null);
};

// Phone number part 2 (next 3 digits) keydown handler
Page.mobpart2number2Keydown = function ($event, widget) {
    restrictNumberInput($event, widget, 3, 'mobpart3number3', 'mobpart1Number1');
};

// Phone number part 3 (last 4 digits) keydown handler
Page.mobpart3number3Keydown = function ($event, widget) {
    restrictNumberInput($event, widget, 4, null, 'mobpart2number2');

    // Trigger eligibility check button on Enter key press when field is complete
    if ($event.key === 'Enter' && (widget.datavalue ?? '').toString().length === 4) {
        if (Page.Widgets.checkEligibityButton) {
            const btnEl = Page.Widgets.checkEligibityButton.$element?.get(0);
            if (btnEl) btnEl.click();
        }
    }
};

// Radio button change handler for SIM type selection
Page.radioset1Change = function ($event, widget, newVal, oldVal) {
    if (Page.Variables.stvDeviceChargesList.dataSet.length === 0 || Page.Variables.stvselecteddevice.dataSet.dataValue !== "Bring you Own phone") {


        //Show SIM type message container when selection changes
        //Page.Widgets.containerSimTypeMessage.show = true;
        Page.isSimChecked = true;
        checkWorkflow();
    }




};

// Add recommended plan to cart button click handler
Page.button7Click = function ($event, widget) {

    const cartList = Page.Variables.stvShoppingCartList.dataSet;
    if (cartList.some(item => item.type !== "plan")) {
        const lastItem = cartList[cartList.length - 1];
        const cartId = lastItem ? lastItem.cartid : '';


        const newItem = {
            name: Page.Variables.stvRecommendedPlan.dataSet.name,
            cartid: cartId,
            price: Page.Variables.stvRecommendedPlan.dataSet.price,
            image: Page.Variables.stvRecommendedPlan.dataSet.image,
            type: Page.Variables.stvRecommendedPlan.dataSet.type
        };
        // ---- Update Cart List ----
        if (cartList && cartList.length > 1) {
            cartList.splice(cartList.length - 1, 0, newItem);  // second-last
        } else if (cartList) {
            cartList.push(newItem); // normal push
        }

        // ---- Reassign ----
        Page.Variables.stvShoppingCartList.dataSet = cartList;

        Page.cartItems(cartList);

    }


};

// Anchor/link click handler for navigation based on item type
Page.anchor2Click = function ($event, widget, item, currentItemWidgets) {

    if (item.type === "mobile") {
        // Navigate to Shop Phones page
        App.Actions.goToPage_ShopPhones.invoke();
    } else if (item.type === "plan") {
        // Navigate to Shop Plans page
        App.Actions.goToPage_ShopPlans.invoke();
    }
};

// Checkout button click handler
Page.button5_1Click = function ($event, widget) {
    // Check if user is authenticated
    if (!App.Variables.loggedInUser.dataSet.isAuthenticated) {
        // Show login dialog if not logged in
        App.Widgets.CommonLoginDialog.open();
    } else {
        // Navigate to checkout page if logged in
        App.Actions.goToPage_CheckOut.invoke();
    }
};

// Keep my number checkbox change handler
Page.checkboxKeepMyNumberChange = function ($event, widget, newVal, oldVal) {

    // TODO: Add logic for keeping existing phone number

    Page.isNumberCheckRequired = newVal;

    checkWorkflow();

};

// Check IMEI button click handler
Page.buttonCheckIMEIClick = function ($event, widget) {
    // Invoke IMEI check service if IMEI number is provided
    if (Page.Widgets.imeiNumber.datavalue) {
        Page.Variables.wsChechIMEINumber.invoke();
    }
};





function checkWorkflow() {


    App.Variables.stvSIMTypeAndPortChck.dataSet = {
        "SIMType": Page.Widgets.radiosetSimTypes.displayValue,
        "portCheck": Page.isNumberCheckRequired
    }

    if ((Page.isSimChecked && Page.isNumberCheckRequired && Page.isNumberVerified && Page.isCompatibilityCheck && Page.Variables.stvDevicePlansList.dataSet.length > 0) || (Page.isSimChecked && !Page.isNumberCheckRequired && !Page.isNumberVerified && Page.isCompatibilityCheck && Page.Variables.stvDevicePlansList.dataSet.length > 0)) {
        Page.isEnableButton = true;

    } else {
        Page.isEnableButton = false;
    }


    // if (Page.Variables.stvDeviceChargesList.dataSet.length > 0 && Page.Variables.stvOneTimeChargesList.dataSet.length > 0) {

    //     if ((Page.isSimChecked && Page.isNumberCheckRequired && Page.isCompatibilityCheck && Page.isNumberVerified) || (Page.isSimChecked && Page.isCompatibilityCheck && !Page.isNumberCheckRequired && !Page.isNumberVerified)) {
    //         Page.isEnableButton = true;

    //     } else {
    //         Page.isEnableButton = false;
    //     }


    // }


}
Page.checkEligibityButtonClick = function ($event, widget) {

    Page.Variables.wsChechMobileNumber.invoke();

};
Page.select3Change = function ($event, widget, newVal, oldVal) {
    Page.Widgets.containerMessage.show = true
    Page.isCompatibilityCheck = true;
    checkWorkflow();


};
Page.select4Change = function ($event, widget, newVal, oldVal) {


    Page.Widgets.containerSimTypeMessage.show = true;
    Page.isSimChecked = true;
    checkWorkflow();



};

/**
 * IMEI Check button click handler for button11 (container66)
 * Invokes IMEI check service when text3 has a valid value
 * Button caption will be updated to "Verified" by wsChechIMEINumberonSuccess handler
 */
Page.button11Click = function ($event, widget) {
    if (Page.Widgets.text3.datavalue) {
        Page.Variables.wsChechIMEINumber.invoke();
    }
};

/**
 * UPDATED button3Click - Remove item from cart with API call (replicated from Dashboard logic)
 * This function now properly updates the backend cart instead of just filtering local display
 */
Page.button3Click = function ($event, widget, item, currentItemWidgets) {
    console.log('=== CART ITEM REMOVAL STARTED ===');
    console.log('Item to remove:', item);

    // Task 4.1: Validate cart exists before update
    var cartData = App.Variables.wsGetCartByUserId.dataSet.data[0];

    if (!cartData || !cartData.id) {
        console.error('Cart data not available. Cannot remove item.');
        return;
    }

    console.log('Cart ID:', cartData.id);
    console.log('Current cart items:', cartData.cartItem ? cartData.cartItem.length : 0);

    // Task 2.2: Build complete cart update payload with item removal
    // Filter out the clicked item from the actual cart items (not just display list)
    var updatedCartItems = _.filter(cartData.cartItem, function (cartItem) {
        var cartItemName = cartItem.product && cartItem.product.name ? cartItem.product.name : '';
        var itemToRemoveName = item.name;

        // Return true to keep the item, false to remove it
        return cartItemName !== itemToRemoveName;
    });

    console.log('Updated cart items count:', updatedCartItems.length);

    // Task 4.2: Handle empty cart scenario
    // if (updatedCartItems.length === 0) {
    //     console.log('Cart is now empty. Redirecting to Dashboard...');
    //     // Clear local variables
    //     Page.Variables.stvShoppingCartList.dataSet = [];
    //     Page.Variables.stvDeviceChargesList.dataSet = [];
    //     Page.Variables.stvDevicePlansList.dataSet = [];
    //     Page.Variables.stvOneTimeChargesList.dataSet = [];
    //     Page.stvOverallTotal = 0;

    //     // Navigate to Dashboard
    //     App.Actions.goToPage_Dashboard.invoke();
    //     return;
    // }

    // Build complete payload with all required fields (similar to Dashboard)
    var updatePayload = {
        "@type": cartData["@type"] || "ShoppingCart",
        "id": cartData.id,
        "name": cartData.name,
        "description": cartData.description,
        "href": cartData.href,
        "creationDate": cartData.creationDate,
        "updateDate": new Date().toISOString(),
        "status": cartData.status || "inPreparation",
        "validFor": cartData.validFor,
        "cartTotalPrice": cartData.cartTotalPrice || [],
        "relatedParty": cartData.relatedParty || [],
        "cartItem": updatedCartItems
    };

    console.log('Update payload prepared:', updatePayload);

    // Task 2.3: Configure sv_updateCart with cart ID and updated payload
    Page.Variables.sv_updateCart.setInput({
        "shoppingCartId": cartData.id,
        "RequestBody": updatePayload
    });

    // Task 2.4: Invoke sv_updateCart to persist changes
    console.log('Invoking cart update API...');
    Page.Variables.sv_updateCart.invoke();
};

/**
 * Task 3.1: Success handler for cart update API
 * Updates App-level variables and refreshes local display
 */
Page.sv_updateCartonSuccess = function (variable, data) {
    console.log('=== CART UPDATE SUCCESS ===');
    console.log('Updated cart data:', data);



    // Task 3.2: Update App-level variables
    if (data) {
        App.Variables.wsGetCartByUserId.dataSet.data[0] = data;
        App.Variables.stvShoppingCartID.dataSet.dataValue = data.id;
        App.Variables.stvCartItems.dataSet = data;

        console.log('App-level variables updated');

        // Task 3.3: Refresh local cart display
        // Process the updated cart data to refresh the display
        var processedItems = [];

        if (data.cartItem && data.cartItem.length > 0) {
            data.cartItem.forEach(function (item) {
                // Extract product and offering names (lowercase for comparison)
                var productName = item.product && item.product.name ? item.product.name.toLowerCase() : '';
                var offeringName = item.productOffering && item.productOffering.name ? item.productOffering.name.toLowerCase() : '';
                var categoryName = '';

                // Extract category name if available
                if (item.productOffering && item.productOffering.category && item.productOffering.category.length > 0) {
                    categoryName = item.productOffering.category[0].name ? item.productOffering.category[0].name.toLowerCase() : '';
                }

                // Skip add-ons and accessories
                if (
                    categoryName.indexOf('add-on') !== -1 ||
                    categoryName.indexOf('addon') !== -1 ||
                    categoryName.indexOf('accessory') !== -1 ||
                    categoryName.indexOf('accessories') !== -1
                ) {
                    return;
                }

                // Determine item type
                let itemType = '';
                if (offeringName.indexOf('month') !== -1 || offeringName.indexOf('unlimited') !== -1 || offeringName.indexOf('Unlimited-Basic') !== -1 || offeringName.indexOf('basic') !== -1 || offeringName.indexOf('lite') !== -1 || offeringName.indexOf('plus') !== -1) {
                    itemType = 'plan';
                } else if (productName.indexOf('sim') !== -1) {
                    itemType = 'sim';
                } else {
                    itemType = 'mobile';
                }

                // Extract price
                let price = null;

                if (item.itemPrice && item.itemPrice.length > 0) {
                    const priceItem = item.itemPrice[0];

                    if (
                        priceItem.price &&
                        priceItem.price.taxIncludedAmount &&
                        priceItem.price.taxIncludedAmount.value != null
                    ) {
                        price = priceItem.price.taxIncludedAmount.value;
                    } else if (
                        priceItem.taxIncludedAmount &&
                        priceItem.taxIncludedAmount.value != null
                    ) {
                        price = priceItem.taxIncludedAmount.value;
                    }
                }
                // Extract image URL
                var imageUrl = '';
                if (
                    item.productOffering &&
                    item.productOffering.attachment &&
                    item.productOffering.attachment.length > 0
                ) {
                    var attachment = _.find(item.productOffering.attachment, function (att) {
                        return att.name && att.name.toLowerCase().indexOf('image') !== -1;
                    });

                    if (attachment && attachment.url) {
                        imageUrl = attachment.url;
                    } else if (item.productOffering.attachment[0].url) {
                        imageUrl = item.productOffering.attachment[0].url;
                    }
                }

                // Add item
                processedItems.push({
                    name: item.product.name,
                    cartid: data.id,
                    price: price,
                    image: imageUrl,
                    type: itemType
                });
            });
        } else {
            console.log('Cart is now empty. Redirecting to Dashboard...');
            // Clear local variables
            Page.Variables.stvShoppingCartList.dataSet = [];
            Page.Variables.stvDeviceChargesList.dataSet = [];
            Page.Variables.stvDevicePlansList.dataSet = [];
            Page.Variables.stvOneTimeChargesList.dataSet = [];
            Page.stvOverallTotal = 0;

            // Navigate to Dashboard
            App.Actions.goToPage_Dashboard.invoke();
            return;
        }

        // Update local display with processed items
        Page.Variables.stvShoppingCartList.dataSet = processedItems;
        Page.cartItems(processedItems);

        console.log('Local display refreshed with', processedItems.length, 'items');
    }
};

/**
 * Task 4.3: Error handler for cart update API
 */
Page.sv_updateCartonError = function (variable, data) {
    console.error('=== CART UPDATE ERROR ===');
    console.error('Error occurred while updating cart');
    console.error('Error data:', data);
    console.error('Error message:', data && data.message ? data.message : 'No message');
    console.error('Error status:', data && data.status ? data.status : 'No status');

    // Log the request that failed
    var requestBody = variable.dataBinding && variable.dataBinding.find(function (binding) {
        return binding.target === 'RequestBody';
    });

    if (requestBody) {
        console.error('Request body that caused error:', JSON.stringify(requestBody.value, null, 2));
    }

    // Check for specific error types
    if (data && data.error) {
        console.error('Detailed error info:', data.error);
    }

    if (data && data.errors) {
        console.error('Validation errors:', data.errors);
    }

    console.error('=== CART UPDATE ERROR END ===');
};


Page.wsChechIMEINumberOwnPhoneonError = function (variable, data) {

};
Page.wsChechIMEINumberOwnPhoneonSuccess = function (variable, data) {
    Page.isCompatibilityCheck = true;
    Page.isBringYourPhone = true;

    Page.Widgets.buttonCheckIMEI.caption = "Verified";

    checkWorkflow();

};
Page.imeiNumberKeydown = function ($event, widget) {
    restrictNumberInput($event, widget, 16);
    if ((Page.Widgets.imeiNumber.datavalue ?? "").toString().length !== 15) {
        Page.Widgets.buttonCheckIMEI.caption = "Check";
        Page.isBringYourPhone = false;
        Page.isCompatibilityCheck = false;
        checkWorkflow();
    }

};
Page.numberIMEiKeydown = function ($event, widget) {
    restrictNumberInput($event, widget, 16);
    if ((Page.Widgets.numberIMEi.datavalue ?? "").toString().length !== 15) {
        Page.Widgets.buttonCheck.caption = "Check";
        Page.isCompatibilityCheck = false;
        checkWorkflow();
    }


};
Page.switch1Change = function ($event, widget, newVal, oldVal) {
    if (newVal === "Device Model") {

        Page.Widgets.containerDeviceModel.show = true;
        Page.Widgets.containerIMEI.show = false;


    } else if (newVal === "IMEI") {
        Page.Widgets.containerDeviceModel.show = false;
        Page.Widgets.containerIMEI.show = true;

    }

};
Page.btnDeleteClick = function ($event, widget, item, currentItemWidgets) {
    console.log('=== CART ITEM REMOVAL STARTED ===');
    console.log('Item to remove:', item);

    // Task 4.1: Validate cart exists before update
    var cartData = App.Variables.wsGetCartByUserId.dataSet.data[0];

    if (!cartData || !cartData.id) {
        console.error('Cart data not available. Cannot remove item.');
        return;
    }

    console.log('Cart ID:', cartData.id);
    console.log('Current cart items:', cartData.cartItem ? cartData.cartItem.length : 0);

    // Task 2.2: Build complete cart update payload with item removal
    // Filter out the clicked item from the actual cart items (not just display list)
    var updatedCartItems = _.filter(cartData.cartItem, function (cartItem) {
        var cartItemName = cartItem.product && cartItem.product.name ? cartItem.product.name : '';
        var itemToRemoveName = item.name;

        // Return true to keep the item, false to remove it
        return cartItemName !== itemToRemoveName;
    });

    console.log('Updated cart items count:', updatedCartItems.length);


    var updatePayload = {
        "@type": cartData["@type"] || "ShoppingCart",
        "id": cartData.id,
        "name": cartData.name,
        "description": cartData.description,
        "href": cartData.href,
        "creationDate": cartData.creationDate,
        "updateDate": new Date().toISOString(),
        "status": cartData.status || "inPreparation",
        "validFor": cartData.validFor,
        "cartTotalPrice": cartData.cartTotalPrice || [],
        "relatedParty": cartData.relatedParty || [],
        "cartItem": updatedCartItems
    };

    console.log('Update payload prepared:', updatePayload);

    // Task 2.3: Configure sv_updateCart with cart ID and updated payload
    Page.Variables.sv_updateCart.setInput({
        "shoppingCartId": cartData.id,
        "RequestBody": updatePayload
    });

    // Task 2.4: Invoke sv_updateCart to persist changes
    console.log('Invoking cart update API...');
    Page.Variables.sv_updateCart.invoke();

};
