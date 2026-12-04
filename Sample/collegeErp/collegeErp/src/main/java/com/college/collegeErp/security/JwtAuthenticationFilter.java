
package com.college.collegeErp.security;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

import lombok.RequiredArgsConstructor;

import org.springframework.http.HttpHeaders;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.web.authentication.WebAuthenticationDetailsSource;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;

@Component
@RequiredArgsConstructor
public class JwtAuthenticationFilter extends OncePerRequestFilter {

    private final JwtService jwtService;

    private final CustomUserDetailsService userDetailsService;

    private final TokenRevocationService revocationService;

    @Override
    protected void doFilterInternal(
            HttpServletRequest request,
            HttpServletResponse response,
            FilterChain filterChain)
            throws ServletException, IOException {

        String authorizationHeader =
                request.getHeader(HttpHeaders.AUTHORIZATION);

        // 1. Check Authorization header
        if (authorizationHeader == null ||
                !authorizationHeader.startsWith("Bearer ")) {

            filterChain.doFilter(request, response);
            return;
        }

        String token = authorizationHeader.substring(7);

        try {

            // 2. Extract JWT information
            String email = jwtService.extractUsername(token);

            String jti = jwtService.extractJti(token);

            // 3. Check whether token is revoked
            if (email == null || revocationService.isRevoked(jti)) {

                SecurityContextHolder.clearContext();

                response.sendError(
                        HttpServletResponse.SC_UNAUTHORIZED,
                        "Invalid or revoked token"
                );

                return;
            }

            // 4. Authenticate only if context is empty
            if (SecurityContextHolder.getContext()
                    .getAuthentication() == null) {

                UserDetails userDetails =
                        userDetailsService.loadUserByUsername(email);

                // 5. Validate user and JWT
                if (!userDetails.isEnabled()
                        || !jwtService.isTokenValid(token, userDetails)) {

                    SecurityContextHolder.clearContext();

                    response.sendError(
                            HttpServletResponse.SC_UNAUTHORIZED,
                            "Invalid or expired token"
                    );

                    return;
                }

                // 6. Enforce mandatory password change
                if (userDetails instanceof AppUserDetails appUserDetails
                        && Boolean.TRUE.equals(
                        appUserDetails.getUser()
                                .getMustChangePassword())) {

                    String path = request.getServletPath();

                    boolean allowedPath =
                            path.equals("/api/v1/auth/change-password")
                                    || path.equals("/api/v1/auth/logout");

                    if (!allowedPath) {

                        response.sendError(
                                HttpServletResponse.SC_FORBIDDEN,
                                "Please change your temporary password first"
                        );

                        return;
                    }
                }

                // 7. Create authentication object
                UsernamePasswordAuthenticationToken authentication =
                        new UsernamePasswordAuthenticationToken(
                                userDetails,
                                null,
                                userDetails.getAuthorities()
                        );

                authentication.setDetails(
                        new WebAuthenticationDetailsSource()
                                .buildDetails(request)
                );

                // 8. Store authentication in SecurityContext
                SecurityContextHolder.getContext()
                        .setAuthentication(authentication);
            }

        } catch (Exception exception) {

            SecurityContextHolder.clearContext();

            response.sendError(
                    HttpServletResponse.SC_UNAUTHORIZED,
                    "Authentication failed"
            );

            return;
        }

        // 9. Continue filter chain
        filterChain.doFilter(request, response);
    }
}
