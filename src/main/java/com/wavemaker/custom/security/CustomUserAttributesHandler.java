package com.wavemaker.custom.security;

import com.wavemaker.runtime.security.Attribute;
import com.wavemaker.runtime.security.WMAuthentication;
import com.wavemaker.runtime.security.handler.WMAuthenticationSuccessHandler;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Component;

import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import javax.sql.DataSource;
import java.io.IOException;
import java.util.Map;

/**
 * Custom authentication success handler to add first name and last name as user attributes
 * from the database after successful authentication.
 */
@Component
public class CustomUserAttributesHandler implements WMAuthenticationSuccessHandler {

    private static final Logger logger = LoggerFactory.getLogger(CustomUserAttributesHandler.class);

    @Autowired
    private DataSource quickmobileDataSource;

    @Override
    public void onAuthenticationSuccess(HttpServletRequest request, HttpServletResponse response,
                                        WMAuthentication authentication) throws IOException, ServletException {
        try {
            String username = authentication.getPrincipal();
            logger.info("Adding custom user attributes for user: {}", username);

            // Create JdbcTemplate to query the database
            JdbcTemplate jdbcTemplate = new JdbcTemplate(quickmobileDataSource);

            // Query to fetch first name and last name based on username (email)
            String query = "SELECT first_name, last_name FROM users WHERE email = ?";
            
            Map<String, Object> userDetails = jdbcTemplate.queryForMap(query, username);

            if (userDetails != null) {
                String firstName = (String) userDetails.get("first_name");
                String lastName = (String) userDetails.get("last_name");

                // Add first name and last name as custom attributes with ALL scope
                // This makes them available on both client and server side
                if (firstName != null) {
                    authentication.addAttribute("firstName", firstName, Attribute.AttributeScope.ALL);
                    logger.debug("Added firstName attribute: {}", firstName);
                }

                if (lastName != null) {
                    authentication.addAttribute("lastName", lastName, Attribute.AttributeScope.ALL);
                    logger.debug("Added lastName attribute: {}", lastName);
                }

                logger.info("Successfully added user attributes for user: {}", username);
            } else {
                logger.warn("No user details found for username: {}", username);
            }

        } catch (Exception e) {
            logger.error("Error while adding custom user attributes", e);
            // Don't throw exception to avoid blocking the authentication flow
        }
    }
}
