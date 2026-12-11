
public class MultiFunctionPrinter
        implements Printer, Scanner, FaxMachine {

    @Override
    public void print() {

        System.out.println("Printing document");
    }

    @Override
    public void scan() {

        System.out.println("Scanning document");
    }

    @Override
    public void fax() {

        System.out.println("Faxing document");
    }
}

