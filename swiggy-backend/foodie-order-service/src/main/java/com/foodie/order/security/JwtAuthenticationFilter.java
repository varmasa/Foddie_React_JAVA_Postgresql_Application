package com.foodie.order.security;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.io.Decoders;
import io.jsonwebtoken.security.Keys;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;
import javax.crypto.SecretKey;
import java.io.IOException;
import java.util.Collections;

@Component
public class JwtAuthenticationFilter extends OncePerRequestFilter {
    private final SecretKey signingKey;
    private final JdbcTemplate jdbcTemplate;
    private final String revocationQuery;

    public JwtAuthenticationFilter(@Value("${app.jwt.secret}") String secret,
                                   @Value("${app.jwt.revocation-query}") String revocationQuery,
                                   JdbcTemplate jdbcTemplate) {
        this.signingKey = Keys.hmacShaKeyFor(Decoders.BASE64.decode(secret));
        this.jdbcTemplate = jdbcTemplate;
        this.revocationQuery = revocationQuery;
    }

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain chain)
            throws ServletException, IOException {
        String header = request.getHeader("Authorization");
        if (header == null || !header.startsWith("Bearer ")) {
            chain.doFilter(request, response);
            return;
        }
        try {
            String token = header.substring(7);
            Claims claims = Jwts.parser().verifyWith(signingKey).build().parseSignedClaims(token).getPayload();
            String email = claims.getSubject();
            String jti = claims.getId();
            if (email == null || email.isBlank() || jti == null || jti.isBlank()) {
                response.sendError(HttpServletResponse.SC_UNAUTHORIZED, "Invalid access token");
                return;
            }
            // Fail closed: if the revocation table cannot be checked, do not accept the token.
            Boolean revoked = jdbcTemplate.queryForObject(revocationQuery, Boolean.class, jti);
            if (Boolean.TRUE.equals(revoked)) {
                response.sendError(HttpServletResponse.SC_UNAUTHORIZED, "Access token has been revoked");
                return;
            }
            var authentication = new UsernamePasswordAuthenticationToken(email, null, Collections.emptyList());
            SecurityContextHolder.getContext().setAuthentication(authentication);
        } catch (Exception ex) {
            SecurityContextHolder.clearContext();
            response.sendError(HttpServletResponse.SC_UNAUTHORIZED, "Invalid or expired access token");
            return;
        }
        chain.doFilter(request, response);
    }
}
