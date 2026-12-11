public class UserRepository {

    public void save(String email) {

        System.out.println(
                "INSERT INTO users VALUES ('" + email + "')"
        );

        System.out.println("User saved successfully");
    }
}
