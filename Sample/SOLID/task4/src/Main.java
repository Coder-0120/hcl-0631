
public class Main {

    public static void main(String[] args) {

        // Create dependencies
        UserValidator validator = new UserValidator();

        UserRepository repository = new UserRepository();

        FakeNotifier fakeNotifier = new FakeNotifier();

        // Inject dependencies through constructor
        UserService userService = new UserService(
                validator,
                repository,
                fakeNotifier
        );

        // Register user
        userService.register(
                "yashi@gmail.com",
                "yashi123"
        );

        // Verify notification
        if (fakeNotifier.isNotificationSent()
                && fakeNotifier.getLastEmail()
                .equals("yashi@gmail.com")) {

            System.out.println("TEST PASSED");

        } else {

            System.out.println("TEST FAILED");
        }
    }
}
