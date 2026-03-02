# 🚀 Migration Report

## 📌 Version: 11.15

- Removed prefabProperties.properties from the [`Google_SSO, QRCode`] prefabs, as this file is no longer used


- Updated optimizeUIBuild property value to true in build.xml


## 📌 Version: 11.14

- Updated ui-build.js file


- Updated `app.web.compression.mimetypes.excludePatterns` to include ``text/event-stream`` in app.properties


- Upserted `1` tokens in `src/main/webapp/design-tokens/overrides/components/form-controls/form-controls.json`


- Removed [`app.build.ui.spa.enabled, app.build.ui.ng.config, app.build.ui.mode`] properties that are starting with ['build.\*' and 'app.build.\*'] from 'app.properties'.
- Resolved placeholders for properties such as [`app.proxy.port, app.cdnUrl, app.web.compression.mimetypes.excludePatterns, ...and 11 more.`] in 'app.properties' with actual values from 'development.properties'.
- Removed duplicate properties from the profile files: `[ development: (app.proxy.port, app.cdnUrl, app.web.compression.mimetypes.excludePatterns, ...and 11 more.) ]; [ deployment: (app.proxy.port, app.cdnUrl, app.web.compression.mimetypes.excludePatterns, ...and 10 more.) ]` that matched the values in app.properties 
- Removed service properties from profile(s) [`[ development : (38) ], [ deployment : (38) ]`] that matched the default values in their respective service JSONs.
- Removed '/src/conf' folder(s) from the service(s) [`getBrands, getPlansPostApI, getMobilesByBrands`].
- Removed [`locations , yamlLocations`] property source references from 'appPropertySourcesPlaceHolderConfigurer' bean in 'project-springapp.xml'.


- Updated build.xml file


- Updated maven version from `3.9.11` to  `3.9.12` in `maven-wrapper.properties` file 


- Updated ui-build.js file


