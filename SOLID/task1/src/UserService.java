
public class UserService {
    UserRepository userRepository = new UserRepository();
    UserValidator userValidator = new UserValidator();
    EmailNotifier emailNotifier = new EmailNotifier();
    public void register(String email, String pwd) {
        userRepository.save();
        userValidator.validate(email);
        emailNotifier.notify(email);
    }
}

