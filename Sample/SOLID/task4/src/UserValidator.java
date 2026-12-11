
public class UserValidator {

    public void validate(String email, String pwd) {

        if (email == null || !email.contains("@")) {
            throw new IllegalArgumentException(
                    "Invalid email"
            );
        }

        if (pwd == null || pwd.length() < 6) {
            throw new IllegalArgumentException(
                    "Password must contain at least 6 characters"
            );
        }

        System.out.println("Validation successful");
    }
}

