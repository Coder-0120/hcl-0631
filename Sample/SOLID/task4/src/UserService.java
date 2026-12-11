
public class UserService {

    private final UserValidator userValidator;
    private final UserRepository userRepository;
    private final Notifier notifier;

    // Constructor Injection
    public UserService(
            UserValidator userValidator,
            UserRepository userRepository,
            Notifier notifier) {

        this.userValidator = userValidator;
        this.userRepository = userRepository;
        this.notifier = notifier;
    }

    public void register(String email, String pwd) {

        // Step 1: Validate
        userValidator.validate(email, pwd);

        // Step 2: Save
        userRepository.save(email);

        // Step 3: Notify
        notifier.sendNotification(email);

        System.out.println("Registration completed");
    }
}

