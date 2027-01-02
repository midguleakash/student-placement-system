
package com.akash.placement.service;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;

import java.util.Map;

@Service
public class EmailService {

    private final RestClient restClient;

    @Value("${sendlib.api-url}")
    private String apiUrl;

    @Value("${sendlib.api-key}")
    private String apiKey;

    @Value("${sendlib.from-email}")
    private String fromEmail;

    public EmailService(RestClient.Builder builder) {
        this.restClient = builder.build();
    }

    public void sendHtmlEmail(
            String toEmail,
            String subject,
            String htmlContent) {

        Map<String, Object> requestBody = Map.of(
                "from", fromEmail,
                "to", toEmail,
                "subject", subject,
                "html", htmlContent
        );

        restClient.post()
                .uri(apiUrl)
                .header(
                        HttpHeaders.AUTHORIZATION,
                        "Bearer " + apiKey
                )
                .contentType(MediaType.APPLICATION_JSON)
                .body(requestBody)
                .retrieve()
                .toBodilessEntity();
    }

    public void sendJobApplicationConfirmationEmail(
            String toEmail,
            String studentName,
            String jobTitle,
            String companyName) {

        String html = """
                <html>
                <body>
                    <h2>Application Submitted Successfully!</h2>

                    <p>Hello %s,</p>

                    <p>Your job application has been submitted successfully.</p>

                    <p><b>Job:</b> %s</p>
                    <p><b>Company:</b> %s</p>

                    <p>We will notify you about further recruitment updates.</p>

                    <p>Regards,<br>Student Placement System</p>
                </body>
                </html>
                """.formatted(
                studentName,
                jobTitle,
                companyName
        );

        sendHtmlEmail(
                toEmail,
                "Job Application Confirmation - Student Placement System",
                html
        );
    }
}
