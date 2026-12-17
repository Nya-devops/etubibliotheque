package com.openclassrooms.etudiant.configuration.security;

import com.openclassrooms.etudiant.service.JwtService;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;

// The "bouncer": runs once on EVERY request, before it reaches a controller.
// If the request carries a valid wristband (JWT), it tells Spring Security "this person is logged in".
@Component
@RequiredArgsConstructor
public class JwtAuthenticationFilter extends OncePerRequestFilter {

    private final JwtService jwtService;
    private final CustomUserDetailService customUserDetailService;

    @Override
    protected void doFilterInternal(HttpServletRequest request,
                                    HttpServletResponse response,
                                    FilterChain filterChain) throws ServletException, IOException {

        // 1. Look for the header "Authorization: Bearer <token>"
        String header = request.getHeader("Authorization");
        if (header == null || !header.startsWith("Bearer ")) {
            filterChain.doFilter(request, response);   // no wristband: let it continue, Spring Security will block protected URLs
            return;
        }

        try {
            // 2. Cut off "Bearer " (7 characters) to keep only the token, then read the login inside it
            String token = header.substring(7);
            String login = jwtService.extractUsername(token);

            // 3. Load that staff member and mark the request as "logged in"
            UserDetails user = customUserDetailService.loadUserByUsername(login);
            UsernamePasswordAuthenticationToken authentication =
                    new UsernamePasswordAuthenticationToken(user, null, user.getAuthorities());
            SecurityContextHolder.getContext().setAuthentication(authentication);
        } catch (Exception e) {
            // Fake, changed or expired token: we don't mark the request as logged in, so it gets a 401
            SecurityContextHolder.clearContext();
        }

        // 4. Let the request continue to the controller
        filterChain.doFilter(request, response);
    }
}
