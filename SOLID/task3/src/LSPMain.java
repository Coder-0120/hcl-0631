
public class LSPMain {

    public static void main(String[] args) {

        Bird sparrow = new Sparrow();
        Bird penguin = new Penguin();

        sparrow.eat();
        penguin.eat();

        // Only flying birds implement Flyable
        Flyable flyingBird = new Sparrow();
        flyingBird.fly();
    }
}
