import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Header from "@/components/Header";
import SearchFilters from "@/components/SearchFilters";
import ListingCard from "@/components/ListingCard";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { LogIn, Search, MapPin, Users, Shield, Star, Heart } from "lucide-react";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import heroImage from "@/assets/hero-students.jpg";
import usePaletteFromImage from "@/hooks/usePaletteFromImage";
interface Listing {
  id: string;
  title: string;
  location: string;
  type: 'hostel' | 'flat' | 'house';
  rent: number;
  gender: 'men' | 'women' | 'unisex';
  facilities: string[];
  images: string[];
  contactNumber: string;
  postedBy: string;
}
const Home = () => {
  const {
    user,
    isLoading
  } = useAuth();
  const navigate = useNavigate();
  const [listings, setListings] = useState<Listing[]>([]);
  const [filteredListings, setFilteredListings] = useState<Listing[]>([]);
  const [isLoadingListings, setIsLoadingListings] = useState(true);

  // Search and filter states
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedType, setSelectedType] = useState("all");
  const [selectedGender, setSelectedGender] = useState("all");
  const [selectedBudgetRange, setSelectedBudgetRange] = useState<[number, number]>([0, 30000]);
  useEffect(() => {
    if (user) {
      ensureUserProfile();
      fetchListings();
    }
  }, [user]);
  const ensureUserProfile = async () => {
    try {
      // Check if user already has a profile
      const {
        data: existingProfile
      } = await supabase.from('profiles').select('id').eq('user_id', user?.id).single();
      if (!existingProfile) {
        // Create profile for existing user
        const userName = user?.user_metadata?.name || user?.email?.split('@')[0] || 'Student';
        await supabase.from('profiles').insert([{
          user_id: user?.id,
          name: userName
        }]);
      }
    } catch (error) {
      console.error('Error ensuring user profile:', error);
    }
  };
  const fetchListings = async () => {
    try {
      // First fetch the listings
      const {
        data: listingsData,
        error: listingsError
      } = await supabase.from('listings').select('*').order('created_at', {
        ascending: false
      });
      if (listingsError) {
        throw listingsError;
      }

      // Get unique user IDs from listings
      const userIds = [...new Set(listingsData?.map(listing => listing.user_id) || [])];

      // Fetch profile names for these users
      const {
        data: profilesData,
        error: profilesError
      } = await supabase.from('profiles').select('user_id, name').in('user_id', userIds);
      if (profilesError) {
        console.error('Error fetching profiles:', profilesError);
      }

      // Create a map of user_id to name for quick lookup
      const profilesMap = new Map(profilesData?.map(profile => [profile.user_id, profile.name]) || []);

      // Transform the data to match the expected format
      const transformedListings: Listing[] = listingsData?.map(listing => ({
        id: listing.id,
        title: listing.title,
        location: listing.location,
        type: listing.type as 'hostel' | 'flat' | 'house',
        rent: listing.rent,
        gender: listing.gender as 'men' | 'women' | 'unisex',
        facilities: listing.facilities || [],
        // Handle both file names from old listings and proper URLs from new listings
        images: listing.images && listing.images.length > 0 && listing.images[0].includes('supabase.co') ? listing.images : ["https://images.unsplash.com/photo-1459767129954-1b1c1f9b9ace?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80"],
        contactNumber: listing.contact_number,
        postedBy: profilesMap.get(listing.user_id) || "Student"
      })) || [];
      setListings(transformedListings);
      setFilteredListings(transformedListings);
    } catch (error) {
      console.error('Error fetching listings:', error);
    } finally {
      setIsLoadingListings(false);
    }
  };

  // Filter listings based on search and filters
  useEffect(() => {
    let filtered = listings;

    // Search filter
    if (searchTerm) {
      filtered = filtered.filter(listing => listing.title.toLowerCase().includes(searchTerm.toLowerCase()) || listing.location.toLowerCase().includes(searchTerm.toLowerCase()));
    }

    // Type filter
    if (selectedType !== "all") {
      filtered = filtered.filter(listing => listing.type === selectedType);
    }

    // Gender filter
    if (selectedGender !== "all") {
      filtered = filtered.filter(listing => listing.gender === selectedGender);
    }

    // Budget filter by range
    const [minBudget, maxBudget] = selectedBudgetRange;
    filtered = filtered.filter((listing) => listing.rent >= minBudget && listing.rent <= maxBudget);
    setFilteredListings(filtered);
  }, [listings, searchTerm, selectedType, selectedGender, selectedBudgetRange]);
const themeVars = usePaletteFromImage("/lovable-uploads/50901919-7485-4281-9672-79477fd328f1.png");
  const handleClearFilters = () => {
    setSearchTerm("");
    setSelectedType("all");
    setSelectedGender("all");
    setSelectedBudgetRange([0, 30000]);
  };
  if (!user && !isLoading) {
    // Dynamically theme the landing page from the logo colors (light theme)
    // This only affects this page by scoping variables to the wrapper div

    return <div className="min-h-screen bg-gradient-to-br from-background to-muted" style={themeVars}>
        <Header />
        
        {/* Hero Section */}
        <section className="relative min-h-screen flex items-center justify-center px-4 py-8 bg-gradient-to-br from-background to-muted/30">
          <div className="container mx-auto">
            <div className="grid lg:grid-cols-2 gap-8 lg:gap-12 items-center max-w-6xl mx-auto">
              {/* Left Content */}
              <div className="space-y-6 lg:space-y-8 text-center lg:text-left order-1 lg:order-1">
                <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold leading-tight">
                  Find Your Ideal Hostel in{" "}
                  <span className="bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
                    Minutes
                  </span>
                </h1>
                
                <p className="text-lg sm:text-xl text-muted-foreground leading-relaxed max-w-2xl mx-auto lg:mx-0">
                  No brokers. No stress. Just verified stays near your college.
                </p>

                {/* CTA Buttons */}
                <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 justify-center lg:justify-start">
                  <Button 
                    size="lg" 
                    className="px-6 sm:px-8 py-4 sm:py-6 text-base sm:text-lg rounded-full bg-primary text-primary-foreground hover:bg-primary/90 transition-all duration-300 shadow-lg hover:shadow-xl"
                    onClick={() => navigate("/auth")}
                  >
                     Start Searching
                  </Button>
                  <Button 
                    variant="outline" 
                    size="lg" 
                    className="px-6 sm:px-8 py-4 sm:py-6 text-base sm:text-lg rounded-full border-2 hover:bg-muted transition-all duration-300"
                    onClick={() => navigate("/auth")}
                  >
                     Browse Listings
                  </Button>
                </div>
              </div>

              {/* Right Illustration - Mobile Mockup with Map */}
              <div className="relative flex justify-center order-2 lg:order-2">
                <div className="relative">
                  {/* Phone Mockup */}
                  <div className="relative bg-foreground rounded-[2rem] sm:rounded-[2.5rem] p-2 sm:p-3 shadow-2xl w-64 sm:w-80 h-[480px] sm:h-[600px]">
                    <div className="bg-background rounded-[1.5rem] sm:rounded-[2rem] p-4 sm:p-6 h-full flex flex-col relative overflow-hidden">
                      {/* Status Bar */}
                      <div className="flex items-center justify-between mb-4 sm:mb-6">
                        <div className="text-xs sm:text-sm font-medium">9:41</div>
                        <div className="flex items-center gap-1">
                          <div className="w-3 sm:w-4 h-1.5 sm:h-2 bg-muted rounded-sm"></div>
                          <div className="w-5 sm:w-6 h-2 sm:h-3 bg-foreground rounded-sm"></div>
                        </div>
                      </div>
                      
                      {/* App Header */}
                      <div className="text-center mb-4 sm:mb-6">
                        <h3 className="text-base sm:text-lg font-semibold">Find Hostels</h3>
                        <p className="text-xs sm:text-sm text-muted-foreground">Near your college</p>
                      </div>

                      {/* Map Area with Glowing Pin */}
                      <div className="flex-1 bg-gradient-to-br from-primary/20 to-accent/20 rounded-xl sm:rounded-2xl relative overflow-hidden">
                        {/* Map Grid Pattern */}
                        <div className="absolute inset-0 opacity-20">
                          <div className="grid grid-cols-6 sm:grid-cols-8 h-full">
                            {Array.from({ length: 48 }).map((_, i) => (
                              <div key={i} className="border border-muted"></div>
                            ))}
                          </div>
                        </div>
                        
                        {/* Glowing Location Pin */}
                        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2">
                          <div className="relative">
                            {/* Glow Effect */}
                            <div className="absolute inset-0 bg-primary rounded-full blur-lg opacity-60 w-12 sm:w-16 h-12 sm:h-16 -top-3 sm:-top-4 -left-3 sm:-left-4 animate-pulse"></div>
                            {/* Pin */}
                            <MapPin className="h-6 sm:h-8 w-6 sm:w-8 text-primary relative z-10 drop-shadow-lg" fill="currentColor" />
                          </div>
                        </div>

                        {/* Floating Cards */}
                        <div className="absolute top-3 sm:top-4 left-3 sm:left-4 bg-background/90 backdrop-blur-sm rounded-lg p-2 sm:p-3 shadow-lg">
                          <div className="flex items-center gap-1.5 sm:gap-2">
                            <div className="w-2.5 sm:w-3 h-2.5 sm:h-3 bg-green-500 rounded-full"></div>
                            <span className="text-xs font-medium">5 hostels nearby</span>
                          </div>
                        </div>
                        
                        <div className="absolute bottom-3 sm:bottom-4 right-3 sm:right-4 bg-background/90 backdrop-blur-sm rounded-lg p-2 sm:p-3 shadow-lg">
                          <div className="text-xs">
                            <div className="font-medium">₹3,000/month</div>
                            <div className="text-muted-foreground text-xs">Starting price</div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Founders Section */}
        <section className="py-20 bg-muted/30">
          <div className="container mx-auto px-4">
            <div className="text-center mb-16">
              <h2 className="text-3xl md:text-4xl font-bold mb-4">Meet the Founders</h2>
              <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
                Students who experienced the housing struggle firsthand and built the solution
              </p>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto">
              <div className="bg-card rounded-2xl p-8 shadow-sm border text-center">
                <Avatar className="w-24 h-24 mx-auto mb-6">
                  <AvatarImage src="/lovable-uploads/76629de7-eb79-4afc-bc25-5175bd74988f.png" alt="Rahul Chandran" />
                  <AvatarFallback className="bg-gradient-to-br from-purple-400 to-purple-600 text-white text-xl font-semibold">
                    RC
                  </AvatarFallback>
                </Avatar>
                <h3 className="text-xl font-bold mb-4">Rahul Chandran</h3>
                <p className="text-muted-foreground leading-relaxed">
                  Former Government Engineering College Idukki student who faced hostel issues and is now building a better way.
                </p>
              </div>
              
              <div className="bg-card rounded-2xl p-8 shadow-sm border text-center">
                <Avatar className="w-24 h-24 mx-auto mb-6">
                  <AvatarImage src="/lovable-uploads/9f7e2df7-08b6-48b1-a7d9-816b690c55a8.png" alt="Afthah Erooth" />
                  <AvatarFallback className="bg-gradient-to-br from-purple-500 to-purple-700 text-white text-xl font-semibold">
                    AE
                  </AvatarFallback>
                </Avatar>
                <h3 className="text-xl font-bold mb-4">Afthah Erooth</h3>
                <p className="text-muted-foreground leading-relaxed">
                  A +2 student who brings a fresh, real-world student view to the platform.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Footer */}
        <footer className="bg-gradient-to-br from-background to-secondary/20 border-t py-16">
          <div className="container mx-auto px-4">
            <div className="max-w-4xl mx-auto text-center space-y-8">
              {/* Contact Info */}
              <div className="space-y-4">
                <h3 className="text-lg font-semibold">Get in Touch</h3>
                <a 
                  href="mailto:rahulchandran.liv3@gmail.com"
                  className="text-primary hover:text-primary/80 transition-colors font-medium"
                >
                  rahulchandran.liv3@gmail.com
                </a>
              </div>

              {/* Made with love */}
              <div className="flex items-center justify-center gap-2 text-muted-foreground">
                <span>Made with</span>
                <Heart className="h-4 w-4 text-red-500 fill-current" />
                <span>from Rahul and Afthah</span>
              </div>
            </div>
          </div>
        </footer>
      </div>;
  }
  return <div className="min-h-screen bg-background">
      <Header />
      <SearchFilters searchTerm={searchTerm} onSearchChange={setSearchTerm} selectedType={selectedType} onTypeChange={setSelectedType} selectedGender={selectedGender} onGenderChange={setSelectedGender} selectedBudgetRange={selectedBudgetRange} onBudgetRangeChange={(r) => setSelectedBudgetRange(r as [number, number])} onClearFilters={handleClearFilters} />
      
      <main className="container px-4 py-6">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-semibold">
            {isLoadingListings ? "Loading..." : `${filteredListings.length} properties available`}
            {searchTerm && !isLoadingListings && <span className="text-sm text-muted-foreground ml-2">
                for "{searchTerm}"
              </span>}
          </h2>
        </div>
        
        {isLoadingListings ? <div className="text-center py-8">
            <p className="text-muted-foreground">Loading listings...</p>
          </div> : filteredListings.length === 0 ? <div className="text-center py-8">
            <p className="text-muted-foreground">
              {listings.length === 0 ? "No listings available yet. Be the first to list your property!" : "No properties match your search criteria. Try adjusting your filters."}
            </p>
          </div> : <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredListings.map(listing => <ListingCard key={listing.id} {...listing} />)}
          </div>}
      </main>
    </div>;
};
export default Home;