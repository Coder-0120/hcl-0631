
public class ISPMain {

    public static void main(String[] args) {

        // Basic Printer
        Printer basicPrinter = new BasicPrinter();

        basicPrinter.print();

        System.out.println("----------");

        // Multi-function Printer
        MultiFunctionPrinter multi =
                new MultiFunctionPrinter();

        multi.print();
        multi.scan();
        multi.fax();
    }
}

