/*
 * Use App.getDependency for Dependency Injection
 * eg: var DialogService = App.getDependency('DialogService');
 */

/* perform any action on widgets/variables within this block */
Partial.onReady = function () {
    /*
     * variables can be accessed through 'Partial.Variables' property here
     * e.g. to get dataSet in a staticVariable named 'loggedInUser' use following script
     * Partial.Variables.loggedInUser.getData()
     *
     * widgets can be accessed through 'Partial.Widgets' property here
     * e.g. to get value of text widget named 'username' use following script
     * 'Partial.Widgets.username.datavalue'
     */
    // Example: Find user by email

};
Partial.stvsendEmailOTPForm1_saveAction = function ($event) {
    if (Partial.Widgets.stvsendEmailOTPForm1.valid) {
        Partial.emailId = Partial.Widgets.stvsendEmailOTPForm1.formfields.Email.datavalue;
        Partial.LoginOTP = App.generateOTP(6);
        Partial.Variables.wsSendEmail.invoke({
        }, function (data) {
            Partial.Widgets.stvsendEmailOTPForm1.show = false;
            Partial.Widgets.containerLoginForm.show = true;
        }, function (error) {

        });
    }
};
Partial.wsSendEmailonBeforeUpdate = function (variable, inputData, options) {
    debugger;
    if (inputData.RequestBody && inputData.RequestBody) {
        inputData.RequestBody.payload.to = Partial.emailId;
        inputData.RequestBody.payload.templateInput.OTP = Partial.LoginOTP;
    }
};
Partial.wsSendEmailonSuccess = function (variable, data) {

};


Partial.LoginForm_saveAction = function ($event) {
    Partial.Widgets.messageOTPError.show = false;
    var UserOTP = Partial.Widgets.LoginForm.formfields.OTP.datavalue;
    if (Partial.LoginOTP === UserOTP) {
        Partial.Variables.wsFindUserByEmail.invoke({
            "inputFields": {
                "page": "1",
                "size": "20",
                "q": "email='" + Partial.emailId + "'"
            }
        }, function (data) {
            if (data && data.totalElements && data.totalElements > 0) {
                App.Actions.loginAction.invoke();
            } else {
                Partial.Widgets.containerLoginForm.show = false;
                Partial.Widgets.containerstvUserRegisterFormForm.show = true;
            }

        },
            function (error) {

            });



    } else {
        Partial.Widgets.messageOTPError.show = true;
    }
};
Partial.stvUserRegisterFormForm1_saveAction = function ($event) {
    Partial.Widgets.messageReginCrrOTP.show = false;
    var UserRegOTP = Partial.Widgets.LoginForm.formWidgets.OTP.datavalue;
    if (Partial.LoginOTP === UserRegOTP) {
        Partial.Variables.wsCreateUser.invoke({
        }, function (data) {
            App.Actions.loginAction.invoke();
        }, function (error) {

        });
    } else {
        Partial.Widgets.messageReginCrrOTP.show = true;
    }
};

App.loginActiononError = function (variable, data) {

};
App.loginActiononSuccess = function (variable, data) {
    debugger;
    App.Variables.stvUserInfo.dataSet.id = data.userId;
    App.Variables.stvUserInfo.dataSet.name = data.userName;
    //App.Variables.wsGetCartByUserId.invoke();
    var cart = App.Variables.wsGetCartByUserId?.dataSet?.data?.[0];

    if (cart && Object.keys(cart).length > 0) {
        App.Variables.wsUpdateCartWithLoggedUser.invoke({

        }, function (data) {
            App.Variables.wsGetCartByUserId.dataSet.data[0] = data[0];
            Partial.Widgets.CommonLoginDialog.close();
            if (App.activePageName === 'ShoppingCart') {
                App.Actions.goToPage_CheckOut.invoke()
                    ;

            }
            if (window.location.href.includes("MyProfile")) {
                window.location.reload();
            }
        }, function (error) {

        });
    } else {
        App.Variables.wsGetCartByUserId.invoke();
        Partial.Widgets.CommonLoginDialog.close();
        if (App.activePageName === 'ShoppingCart') {
            App.Actions.goToPage_CheckOut.invoke()
                ;

        }
        if (window.location.href.includes("MyProfile")) {
            window.location.reload();
        }
    }




};
Partial.Google_SSO3_1Singin = function ($event, $data) {
    debugger;
    App.userGmailInfo = $data;
    Partial.Variables.wsFindUserByEmail.setInput("q", "email='" + App.userGmailInfo.email + "'");
    Partial.Variables.wsFindUserByEmail.invoke({
    }, function (data) {
        debugger;
        if (data && data.totalElements && data.totalElements > 0) {
            App.Actions.loginAction.dataBinding.j_username = App.userGmailInfo.email;
            App.Actions.loginAction.dataBinding.j_firstname = "test";
            App.Actions.loginAction.invoke();
        } else {
            //TODO set create details before invoke
            const User = {
                "email": App.userGmailInfo.email,
                "firstName": App.userGmailInfo.given_name,
                "lastName": App.userGmailInfo.family_name ? App.userGmailInfo.family_name : "  ",
            };
            Partial.Variables.wsCreateUser.dataBinding.Users = { ...Partial.Variables.wsCreateUser.dataBinding.Users, ...User };
            Partial.Variables.wsCreateUser.invoke({
            }, function (data) {
                //set login details before invoke
                App.Actions.loginAction.dataBinding.j_username = App.userGmailInfo.email;
                App.Actions.loginAction.invoke();
            }, function (error) {

            });
        }

    },
        function (error) {

        });
};
Partial.wsCreateUser1onError = function (variable, data) {

};
Partial.wsCreateUser1onSuccess = function (variable, data) {

};
