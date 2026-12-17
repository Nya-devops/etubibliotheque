package com.openclassrooms.etudiant.service;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.io.Decoders;
import io.jsonwebtoken.security.Keys;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.stereotype.Service;

import javax.crypto.SecretKey;
import java.util.Date;

@Service
public class JwtService {

    // Secret from application.yml -> ${JWT_SECRET} env var
    @Value("${jwt.secret}")
    private String secret;

    // How long a token lives (3600000 ms = 1 hour)
    @Value("${jwt.expiration-ms}")
    private Long expirationMs;

    // Builds the "wristband" for a logged-in user
    public String generateToken(UserDetails userDetails) {
        Date now = new Date();
        return Jwts.builder()
                .subject(userDetails.getUsername())                    // WHO: the user's login
                .issuedAt(now)                                         // WHEN: issued now
                .expiration(new Date(now.getTime() + expirationMs))    // UNTIL: now + 1h
                .signWith(getSigningKey())                             // STAMP: sign with our secret
                .compact();                                            // PRINT: turn it into a string
    }

    // Turns the text secret into a real crypto key (internal helper, hence private)
    private SecretKey getSigningKey() {
        return Keys.hmacShaKeyFor(Decoders.BASE64.decode(secret));
    }

    // Reads a wristband: checks the stamp (signature) and the expiry date, then returns the login inside it.
    // If the token is fake, changed or expired, jjwt throws an error here.
    public String extractUsername(String token) {
        Claims claims = Jwts.parser()
                .verifyWith(getSigningKey())   // check the stamp with our secret
                .build()
                .parseSignedClaims(token)      // also refuses expired tokens
                .getPayload();
        return claims.getSubject();            // the login we put in with .subject(...)
    }
}
