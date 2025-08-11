import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { ArrowLeft, Phone, MapPin, Users, Calendar, Wifi, Car, Dumbbell, Utensils, Home, Bath } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import Header from "@/components/Header";

interface Listing {
  id: string;
  title: string;
  location: string;
  type: string;
  rent: number;
  gender: string;
  facilities: string[];
  images: string[];
  contact_number: string;
  description: string | null;
  created_at: string;
  user_id: string;
}

const facilityIcons: { [key: string]: any } = {
  wifi: Wifi,
  parking: Car,
  gym: Dumbbell,
  kitchen: Utensils,
  furnished: Home,
  bathroom: Bath,
};

const ListingDetails = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [listing, setListing] = useState<Listing | null>(null);
  const [loading, setLoading] = useState(true);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);

  useEffect(() => {
    if (id) {
      fetchListingDetails();
    }
  }, [id]);

  const fetchListingDetails = async () => {
    try {
      const { data, error } = await supabase
        .from('listings')
        .select('*')
        .eq('id', id)
        .single();

      if (error) throw error;
      setListing(data);
    } catch (error) {
      console.error('Error fetching listing details:', error);
      toast({
        title: "Error",
        description: "Failed to load listing details.",
        variant: "destructive",
      });
      navigate('/');
    } finally {
      setLoading(false);
    }
  };

  const handleCallClick = (contactNumber: string) => {
    window.location.href = `tel:${contactNumber}`;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-background to-muted/20">
        <Header />
        <div className="flex items-center justify-center min-h-[60vh]">
          <p className="text-muted-foreground">Loading listing details...</p>
        </div>
      </div>
    );
  }

  if (!listing) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-background to-muted/20">
        <Header />
        <div className="flex items-center justify-center min-h-[60vh]">
          <p className="text-muted-foreground">Listing not found.</p>
        </div>
      </div>
    );
  }

  const validImages = listing.images?.filter(img => img && img.includes('supabase.co')) || [];
  const displayImages = validImages.length > 0 ? validImages : [
    "https://images.unsplash.com/photo-1459767129954-1b1c1f9b9ace?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80"
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-background to-muted/20">
      <Header />
      
      <div className="container mx-auto px-4 py-8 max-w-6xl">
        {/* Back Button */}
        <Button 
          variant="ghost" 
          onClick={() => navigate(-1)}
          className="mb-6 hover:bg-accent"
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Listings
        </Button>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Image Gallery */}
          <div className="lg:col-span-2 space-y-4">
            <Card className="overflow-hidden border-0 shadow-lg">
              <div className="relative">
                <img
                  src={displayImages[currentImageIndex]}
                  alt={listing.title}
                  className="w-full h-96 object-cover"
                />
                {displayImages.length > 1 && (
                  <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 flex gap-2">
                    {displayImages.map((_, index) => (
                      <button
                        key={index}
                        onClick={() => setCurrentImageIndex(index)}
                        className={`w-3 h-3 rounded-full transition-colors ${
                          currentImageIndex === index ? 'bg-white' : 'bg-white/50'
                        }`}
                      />
                    ))}
                  </div>
                )}
              </div>
            </Card>

            {/* Thumbnail Gallery */}
            {displayImages.length > 1 && (
              <div className="grid grid-cols-4 gap-2">
                {displayImages.map((image, index) => (
                  <button
                    key={index}
                    onClick={() => setCurrentImageIndex(index)}
                    className={`relative rounded-lg overflow-hidden border-2 transition-colors ${
                      currentImageIndex === index ? 'border-primary' : 'border-transparent hover:border-muted-foreground'
                    }`}
                  >
                    <img
                      src={image}
                      alt={`${listing.title} ${index + 1}`}
                      className="w-full h-20 object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Details Sidebar */}
          <div className="space-y-6">
            <Card className="border-0 shadow-lg bg-card/80 backdrop-blur-sm">
              <CardContent className="p-6 space-y-6">
                <div>
                  <h1 className="text-2xl font-bold text-foreground mb-2">{listing.title}</h1>
                  <div className="flex items-center gap-2 text-muted-foreground mb-4">
                    <MapPin className="h-4 w-4" />
                    <span>{listing.location}</span>
                  </div>
                  
                  <div className="flex gap-2 mb-4">
                    <Badge variant="secondary" className="capitalize">
                      {listing.type}
                    </Badge>
                    <Badge variant="outline" className="capitalize">
                      <Users className="h-3 w-3 mr-1" />
                      {listing.gender}
                    </Badge>
                  </div>
                </div>

                <Separator />

                <div>
                  <div className="text-3xl font-bold text-primary mb-2">
                    ₹{listing.rent.toLocaleString()}
                    <span className="text-sm font-normal text-muted-foreground">/month</span>
                  </div>
                </div>

                <Separator />

                {/* Facilities */}
                {listing.facilities && listing.facilities.length > 0 && (
                  <div>
                    <h3 className="font-semibold mb-3">Facilities</h3>
                    <div className="grid grid-cols-2 gap-2">
                      {listing.facilities.map((facility, index) => {
                        const IconComponent = facilityIcons[facility.toLowerCase()] || Home;
                        return (
                          <div key={index} className="flex items-center gap-2 text-sm">
                            <IconComponent className="h-4 w-4 text-primary" />
                            <span className="capitalize">{facility}</span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                <Separator />

                {/* Contact */}
                <div className="space-y-3">
                  <Button 
                    onClick={() => handleCallClick(listing.contact_number)}
                    className="w-full bg-primary hover:bg-primary/90"
                    size="lg"
                  >
                    <Phone className="h-4 w-4 mr-2" />
                    Call {listing.contact_number}
                  </Button>
                  
                  <div className="flex items-center gap-2 text-sm text-muted-foreground justify-center">
                    <Calendar className="h-4 w-4" />
                    <span>Listed on {new Date(listing.created_at).toLocaleDateString()}</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Description */}
        {listing.description && (
          <Card className="mt-8 border-0 shadow-lg bg-card/80 backdrop-blur-sm">
            <CardContent className="p-6">
              <h3 className="font-semibold mb-3">Description</h3>
              <p className="text-muted-foreground leading-relaxed">{listing.description}</p>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
};

export default ListingDetails;