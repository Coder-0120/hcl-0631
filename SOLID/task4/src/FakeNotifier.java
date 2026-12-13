
public class FakeNotifier implements Notifier {

    private boolean notificationSent = false;
    private String lastEmail;

    @Override
    public void sendNotification(String email) {

        notificationSent = true;
        lastEmail = email;

        System.out.println(
                "Fake notification sent to " + email
        );
    }

    public boolean isNotificationSent() {
        return notificationSent;
    }

    public String getLastEmail() {
        return lastEmail;
    }
}

