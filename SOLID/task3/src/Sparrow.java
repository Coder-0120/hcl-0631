public class Sparrow extends Bird implements Flyable {

    @Override
    public void eat() {
        System.out.println("Sparrow eats seeds");
    }

    @Override
    public void fly() {
        System.out.println("Sparrow is flying");
    }
}
