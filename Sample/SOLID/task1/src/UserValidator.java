public class UserValidator {
    public boolean validate(String email){
        if(email.contains("@")){
            return true;
        }
        return false;

    }
}
