/*
 * Use App.getDependency for Dependency Injection
 * eg: var DialogService = App.getDependency('DialogService');
 */

/* perform any action on widgets/variables within this block */
Page.onReady = function () {

    // Initialize Page.UserId from user info using App-level function
    var userInfo = App.getLoggedInUserInfo();
    Page.UserId = userInfo.id;

    // Hide button2 on page load (since first filter is auto-selected)
    // Page.Widgets.button2.show = false;
};

// Using App-level function: App.getLoggedInUserInfo()

/**
 * Event handler called before svGetCartByUserId variable is invoked
 * Sets the userId input parameter
 */
Page.svGetCartByUserIdonBeforeUpdate = function (variable, inputData, options) {
    var userInfo = App.getLoggedInUserInfo();
    if (userInfo && userInfo.id) {
        inputData.userId = userInfo.id;
        variable.setInput('userId', userInfo.id);
    } else {
        return;
    }
};

/**
 * Event handler called when svGetCartByUserId successfully retrieves cart data
 * Updates app-level cart variables
 */
Page.svGetCartByUserIdonSuccess = function (variable, data) {
    if (data && data.data && Array.isArray(data.data) && data.data.length > 0) {
        var normalizedCart = Page.normalizeCartResponse(data, 'get');
        Page.Variables.pvCartData.dataSet = normalizedCart;
        App.Variables.stvCartItems.dataSet = data.data[0];
    }
};

/**
 * Event handler called when cartAPI (createCart) successfully creates a new cart
 * Shows mini cart and stores cart data
 */
Page.cartAPIonSuccess = function (variable, data) {
    if (data && data.data && data.data.id) {
        App.Variables.wsGetCartByUserId.dataSet.data[0] = data.data;
        App.Variables.stvShoppingCartID.dataSet.dataValue = data.data.id;
        App.Variables.stvCartItems.dataSet = data.data;
        Page.Widgets.containerMiniCart.show = true;
        //App.Actions.gotoPage_ShoppingCart.invoke();
    }
};

/**
 * Event handler called when cartAPI encounters an error
 * Logs detailed error information for debugging
 */
Page.cartAPIonError = function (variable, data) {
    console.error('=== CART API ERROR ===');
    console.error('Error occurred while creating cart');
    console.error('Error data:', data);
    console.error('Error message:', data && data.message ? data.message : 'No message');
    console.error('Error status:', data && data.status ? data.status : 'No status');
    console.error('Full error object:', JSON.stringify(data, null, 2));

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

    console.error('=== CART API ERROR END ===');
};

/**
 * Event handler called when sv_updateCart successfully updates the cart
 * Updates app-level cart variables and session storage
 */
Page.sv_updateCartonSuccess = function (variable, data) {
    if (data) {

        App.Variables.wsGetCartByUserId.dataSet.data[0] = data;
        App.Variables.stvShoppingCartID.dataSet.dataValue = data.id;
        App.Variables.stvCartItems.dataSet = data;

        var cartData = {
            cartId: data.id,
            userId: data.relatedParty && data.relatedParty[0] ? data.relatedParty[0].partyOrPartyRole.id : null,
            plans: data.cartItem || []
        };
        Page.Widgets.containerMiniCart.show = true;
        //App.Actions.gotoPage_ShoppingCart.invoke();
    }
};

/**
 * Converts plan name with month duration to days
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
 * Transforms plan name from "5GB-3month" format to "5GB/Mon" format
 * UPDATED: Handles "lite-*", "basic-*", "plus-*" to "Unlimited/Mon"
 * Keeps existing logic for GB-based plans
 * @param {string} planName - The plan name to transform
 * @returns {string} Transformed plan name (e.g., "5GB/Mon" or "Unlimited/Mon")
 */
Page.transformPlanName = function (planName) {
    if (!planName) {
        return '';
    }

    // Extract the data amount part (before the dash)
    var parts = planName.split('-');
    if (parts.length > 0) {
        var prefix = parts[0].trim().toLowerCase();

        // Convert lite, basic, plus to Unlimited/Mon
        if (prefix === 'lite' || prefix === 'basic' || prefix === 'plus') {
            return 'Unlimited/Mon';
        }

        // For GB-based plans, keep existing logic (5GB-3month → 5GB/Mon)
        var dataAmount = parts[0].trim();
        return dataAmount + '/Mon';
    }

    return planName + '/Mon';
};

/**
 * Extracts unique plan types from plansdata and stores in uniquePlanTypes variable
 * UPDATED: Groups all lite/basic/plus plans under a single "Unlimited/Mon" entry
 * UPDATED: Automatically selects first tab and displays its filtered data on page load
 * UPDATED: Adds isSelected property to each plan type (first item = true, others = false)
 * UPDATED: Sets tabs active index to highlight the first tab
 * Called when getPlansServiceVar successfully loads data
 */
Page.extractUniquePlanTypes = function () {
    var plansData = Page.Variables.getPlansServiceVar.getData();

    // FIXED: Access response.data instead of response.productOffering
    if (!plansData || !plansData.data || !Array.isArray(plansData.data)) {
        console.log('No plans data available');
        console.log('Plans data structure:', plansData);
        return;
    }

    var uniqueTypes = {};
    var transformedPlans = [];

    // Iterate through all plans and extract unique plan types
    plansData.data.forEach(function (plan) {
        if (plan.name) {
            var transformedName = Page.transformPlanName(plan.name);
            var originalPrefix = plan.name.split('-')[0].trim().toLowerCase();

            // Check if this transformed name already exists
            if (!uniqueTypes[transformedName]) {
                // For Unlimited/Mon, store array of prefixes
                if (transformedName === 'Unlimited/Mon') {
                    uniqueTypes[transformedName] = {
                        planName: transformedName,
                        originalPrefix: ['lite', 'basic', 'plus'],
                        isSelected: false
                    };
                } else {
                    // For GB-based plans, store single prefix
                    uniqueTypes[transformedName] = {
                        planName: transformedName,
                        originalPrefix: plan.name.split('-')[0].trim(),
                        isSelected: false
                    };
                }
            }
        }
    });

    // Convert object to array
    for (var key in uniqueTypes) {
        if (uniqueTypes.hasOwnProperty(key)) {
            transformedPlans.push(uniqueTypes[key]);
        }
    }

    // Set first item as selected
    if (transformedPlans.length > 0) {
        transformedPlans[0].isSelected = true;
    }

    // Update the uniquePlanTypes ModelVariable
    Page.Variables.uniquePlanTypes.setData(transformedPlans);

    console.log('Extracted unique plan types:', transformedPlans);

    // AUTO-SELECT FIRST TAB AND DISPLAY ITS DATA ON PAGE LOAD
    if (transformedPlans.length > 0) {
        var firstPlanType = transformedPlans[0];
        console.log('Auto-selecting first plan type:', firstPlanType.planName);

        // Filter and display data for the first plan type
        Page.filterPlansByType(firstPlanType.originalPrefix);

        // Set the tabs active index to visually highlight the first tab (already selected by default)
        console.log('First tab auto-selected on page load');
    } else {
        // Fallback: Initialize filtered plans with all plans if no unique types found
        Page.Variables.filteredPlans.setData(plansData.data || []);
        console.log('No unique plan types found. Initialized filtered plans with', plansData.data.length, 'items');
    }
};

/**
 * Filters plans to show only 12-month (yearly) plans
 * @param {Array} plans - The plans array to filter
 * @returns {Array} Filtered plans containing "12month" in their name
 */
Page.filterYearPlans = function (plans) {
    if (!plans || !Array.isArray(plans)) {
        return [];
    }

    return plans.filter(function (plan) {
        if (plan.name) {
            return plan.name.indexOf('12month') !== -1;
        }
        return false;
    });
};

/**
 * Filters plans based on selected plan type
 * UPDATED: Handles array of prefixes for Unlimited/Mon filter
 * UPDATED: Applies 12-month filter if toggle1 is enabled
 * @param {string|Array} selectedPrefix - The plan prefix(es) to filter by (e.g., "5GB", ["lite", "basic", "plus"])
 */
Page.filterPlansByType = function (selectedPrefix) {
    var plansData = Page.Variables.getPlansServiceVar.getData();

    // FIXED: Access response.data instead of response.productOffering
    if (!plansData || !plansData.data || !Array.isArray(plansData.data)) {
        console.log('No plans data available for filtering');
        return;
    }

    var filtered;

    // Check if selectedPrefix is an array (for Unlimited/Mon case)
    if (Array.isArray(selectedPrefix)) {
        // Filter plans that start with any of the prefixes in the array
        filtered = plansData.data.filter(function (plan) {
            if (plan.name) {
                var planPrefix = plan.name.split('-')[0].trim().toLowerCase();
                return selectedPrefix.indexOf(planPrefix) !== -1;
            }
            return false;
        });
        console.log('Filtering plans with multiple prefixes:', selectedPrefix);
    } else {
        // Filter plans that start with the selected prefix (single value)
        filtered = plansData.data.filter(function (plan) {
            if (plan.name) {
                var planPrefix = plan.name.split('-')[0].trim();
                return planPrefix === selectedPrefix;
            }
            return false;
        });
        console.log('Filtering plans with single prefix:', selectedPrefix);
    }

    console.log('Filtered plans count:', filtered.length);

    // Apply 12-month filter if toggle1 is enabled
    if (Page.Widgets.toggle1 && Page.Widgets.toggle1.datavalue === true) {
        filtered = Page.filterYearPlans(filtered);
        console.log('Applied 12-month filter. New count:', filtered.length);
    }

    // Update the filteredPlans ModelVariable
    Page.Variables.filteredPlans.setData(filtered);
};

/**
 * Event handler for getPlansServiceVar onSuccess
 * Automatically extracts unique plan types when plans data is loaded
 */
Page.getPlansServiceVaronSuccess = function (variable, data) {
    console.log('API Success - Raw response:', data);
    Page.extractUniquePlanTypes();
};

/**
 * Helper function to map tab title to plan data
 * @param {string} tabTitle - The title of the tab (e.g., "5GB/Mon")
 * @returns {string} The prefix to filter by (e.g., "5GB")
 */
Page.getFilterPrefixFromTabTitle = function (tabTitle) {
    if (!tabTitle) {
        return null;
    }

    // Extract prefix from tab title (e.g., "5GB/Mon" -> "5GB")
    var prefix = tabTitle.split('/')[0].trim();
    return prefix;
};

/**
 * Event handler for tabpane1 (5GB/Mon) select
 */
Page.tabpane1Select = function ($event, widget) {
    console.log('Tab 1 selected: 5GB/Mon');
    Page.filterPlansByType('5GB');
    Page.Widgets.button2.show = true;
};

/**
 * Event handler for tabpane2 (15GB/mon) select
 */
Page.tabpane2Select = function ($event, widget) {
    console.log('Tab 2 selected: 15GB/mon');
    Page.filterPlansByType('15GB');
    Page.Widgets.button2.show = true;
};

/**
 * Event handler for tabpane3 (25GB/mon) select
 */
Page.tabpane3Select = function ($event, widget) {
    console.log('Tab 3 selected: 25GB/mon');
    Page.filterPlansByType('25GB');
    Page.Widgets.button2.show = true;
};

/**
 * Event handler for tabpane4 (35GB/mon) select
 */
Page.tabpane4Select = function ($event, widget) {
    console.log('Tab 4 selected: 35GB/mon');
    Page.filterPlansByType('35GB');
    Page.Widgets.button2.show = true;
};

/**
 * Event handler for button2 ("see more" button) click
 * Displays ALL plans in the list (no filtering) and hides itself
 * UPDATED: Applies 12-month filter if toggle1 is enabled
 * UPDATED: Clears tabs selection instead of button group selection
 */
Page.button2Click = function ($event, widget) {
    var plansData = Page.Variables.getPlansServiceVar.getData();

    if (plansData && plansData.data && Array.isArray(plansData.data)) {
        var allPlans = plansData.data;

        // Apply 12-month filter if toggle1 is enabled
        if (Page.Widgets.toggle1 && Page.Widgets.toggle1.datavalue === true) {
            allPlans = Page.filterYearPlans(allPlans);
            console.log('Applied 12-month filter to all plans. Count:', allPlans.length);
        }

        // Set filteredPlans to all plans (or filtered by 12-month)
        Page.Variables.filteredPlans.setData(allPlans);
        console.log('Displaying all plans:', allPlans.length);

        // Hide button2 after showing all plans
        //Page.Widgets.button2.show = false;

        // Clear tabs selection (optional)
        // Note: tabs don't have a datavalue property like list, so we skip this
    }
};

/**
 * Event handler for toggle1 change event
 * Filters plans to show only 12-month (yearly) plans when enabled
 * Restores previous filter state when disabled
 * UPDATED: Works with tabs instead of button list
 */
Page.toggle1Change = function ($event, widget, newVal, oldVal) {
    console.log('Toggle changed from', oldVal, 'to', newVal);

    var currentFilteredPlans = Page.Variables.filteredPlans.getData() || [];
    var plansData = Page.Variables.getPlansServiceVar.getData();

    if (!plansData || !plansData.data) {
        console.log('No plans data available');
        return;
    }

    if (newVal === true) {
        // Toggle is ON - filter to show only 12-month plans
        console.log('Filtering to 12-month plans only');
        var filteredYearPlans = Page.filterYearPlans(currentFilteredPlans);
        Page.Variables.filteredPlans.setData(filteredYearPlans);
        console.log('12-month plans count:', filteredYearPlans.length);
    } else {
        // Toggle is OFF - restore previous filter state
        console.log('Restoring previous filter state');

        // Check if a tab filter is currently selected
        var activeTabIndex = Page.Widgets.planOptionsTabs.getActiveTabIndex();
        var planOptionsData = Page.Variables.planOptionsData.getData();

        if (activeTabIndex >= 0 && planOptionsData && planOptionsData[activeTabIndex]) {
            var selectedPlan = planOptionsData[activeTabIndex];
            if (selectedPlan && selectedPlan.planName) {
                var prefix = Page.getFilterPrefixFromTabTitle(selectedPlan.planName);
                if (prefix) {
                    // Re-apply the current tab filter (without 12-month filter)
                    console.log('Re-applying tab filter:', prefix);
                    Page.filterPlansByType(prefix);
                }
            }
        } else {
            // No tab filter selected - show all plans
            console.log('No tab filter active - showing all plans');
            Page.Variables.filteredPlans.setData(plansData.data);
        }
    }
};

/**
 * Event handler for button5 (Buy Now button) click
 * Implements cart logic: adds to existing cart or creates new cart
 * ADAPTED FROM DASHBOARD PAGE: Uses same conditional logic for add vs update
 * @param {Object} $event - The click event
 * @param {Object} widget - The button widget
 * @param {Object} item - The current plan item from the list
 * @param {Object} currentItemWidgets - Widgets within the current list item
 */
Page.button5Click = function ($event, widget, item, currentItemWidgets) {
    // Ensure item exists
    if (!item) {
        console.log('No plan item available');
        return;
    }

    console.log('Buy Now clicked for plan:', item.name);

    // Store selected plan ID
    Page.Variables.selectedPlanId.dataSet = item.id;

    // Get current cart data
    var cartData = App.Variables.wsGetCartByUserId.dataSet.data[0];
    var hasCart = cartData && cartData.id ? cartData.id : "";
    // Get logged-in user info using App-level function
    Page.loggedInUser = App.getLoggedInUserInfo();

    if (hasCart) {
        // CART EXISTS - UPDATE LOGIC
        var cartId = cartData && cartData.id ? cartData.id : "";
        var productOfferingPrice = item.productOfferingPrice && item.productOfferingPrice.length > 0 ? item.productOfferingPrice[0] : null;
        var itemTerm = item.itemTerm || [];

        var itemPrice = [];
        var itemTotalPrice = [];

        if (productOfferingPrice) {
            var priceDetail = {
                "@type": "CartPrice",
                "price": {
                    "@type": "Price",
                    "taxIncludedAmount": {
                        "unit": productOfferingPrice.price && productOfferingPrice.price.unit || "USD",
                        "value": productOfferingPrice.price && productOfferingPrice.price.value || 0
                    },
                    "dutyFreeAmount": {
                        "unit": productOfferingPrice.price && productOfferingPrice.price.unit || "USD",
                        "value": productOfferingPrice.price && productOfferingPrice.price.value || 0
                    }
                },
                "priceType": productOfferingPrice.priceType || "recurring",
                "description": productOfferingPrice.description || "recurring",
                "productOfferingPrice": {
                    "@referredType": "ProductOfferingPrice",
                    "@type": "ProductOfferingPriceRef",
                    "name": productOfferingPrice.name || "Basic Prepaid Price",
                    "id": productOfferingPrice.id || "basic-price",
                    "href": productOfferingPrice.href || ""
                },
                "recurringChargePeriod": productOfferingPrice.recurringChargePeriod || "month"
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

        // Retrieve complete cart data from svGetCartByUserId variable
        var fullCartData = cartData;
        var updatePayload;
        var originalCartItems = cartData.cartItem || [];

        // Filter out items with recurring prices (keep only one plan at a time)
        var filteredCartItems = _.filter(originalCartItems, function (item) {
            var hasDataPlansCategory = _.some(item.category || [], function (cat) {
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
        // NO CART EXISTS - CREATE NEW CART
        var cartRequestBody = {
            "@type": "ShoppingCart",
            "cartItem": [
                {
                    "action": "add",
                    "quantity": 1,
                    "status": "active",
                    "@type": "CartItem",
                    "id": item.id,
                    "product": {
                        "name": item.name,
                        "@type": "Product",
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
                    "category": [{ name: "Data Plans", id: "dataplans" }],
                    "productOffering": {
                        "id": item.id,
                        "name": item.name,
                        "@type": "ProductOfferingRef"
                    }
                }
            ],
            "relatedParty": [
                {
                    "role": "customer",
                    "@type": "RelatedPartyOrPartyRole",
                    "partyOrPartyRole": {
                        "id": Page.loggedInUser.id,
                        "name": Page.loggedInUser.name,
                        "@type": "PartyRoleRef",
                        "@referredType": "Customer"
                    }
                }
            ]
        };

        if (Page.Variables.cartAPI) {
            Page.Variables.cartAPI.setInput('RequestBody', cartRequestBody);
            Page.Variables.cartAPI.invoke();
        } else {
            console.warn('cartAPI variable not found in ShopPlans page');
        }
    }


};

Page.getPlansServiceVaronBeforeUpdate = function (variable, inputData, options) {

};

Page.normalizeCartResponse = function (response, sourceType) {
    console.log('Normalizing cart response - sourceType:', sourceType, 'response:', response);

    if (!response) {
        console.warn('normalizeCartResponse: No response provided');
        return null;
    }

    var normalizedCart = null;

    switch (sourceType) {
        case 'get':
            // getCartByUserId returns: { data: [cart1, cart2, ...] }
            normalizedCart = response.data && response.data[0] ? response.data[0] : null;
            break;
        case 'create':
            // createCart returns: { data: {cart} }
            normalizedCart = response.data || null;
            break;
        case 'update':
            // updateCartById returns: {cart} (direct object)
            normalizedCart = response || null;
            break;
        default:
            console.warn('normalizeCartResponse: Unknown sourceType:', sourceType);
            normalizedCart = response;
    }

    console.log('Normalized cart:', normalizedCart);
    return normalizedCart;
};

// Using App-level function: App.convertPlanCharacteristics(item)

// Using App-level function: App.calculateCartTotal(cartItems)
Page.planOptionsTabsChange = function ($event, widget, newPaneIndex, oldPaneIndex) {
    // Get the selected tab's data from the uniquePlanTypes dataset
    var uniquePlanTypesData = Page.Variables.uniquePlanTypes.dataSet;
    
    if (uniquePlanTypesData && uniquePlanTypesData[newPaneIndex]) {
        var selectedTab = uniquePlanTypesData[newPaneIndex];
        
        // Pass the originalPrefix to filterPlansByType (supports both single prefix and array)
        if (selectedTab.originalPrefix) {
            console.log('Tab changed to:', selectedTab.planName, 'Original prefix:', selectedTab.originalPrefix);
            Page.filterPlansByType(selectedTab.originalPrefix);
            Page.Widgets.button2.show = true;
        }
    }
};
