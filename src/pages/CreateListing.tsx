import Header from "@/components/Header";
import CreateListingForm from "@/components/CreateListingForm";

const CreateListing = () => {
  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <main className="container px-4 py-8">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold mb-2">List Your Property</h1>
            <p className="text-muted-foreground">
              Help fellow students by sharing your accommodation experience
            </p>
          </div>
          
          <CreateListingForm />
        </div>
      </main>
    </div>
  );
};

export default CreateListing;