import { Search, User, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";

const Header = () => {
  const navigate = useNavigate();
  const { user } = useAuth();

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-16 items-center justify-between px-4">
        <div className="flex items-center">
          <Link to="/" aria-label="Go to home" className="inline-flex items-center">
            <img 
              src="/lovable-uploads/50901919-7485-4281-9672-79477fd328f1.png" 
              alt="NearbyStay" 
              className="h-8 md:h-10 lg:h-12 w-auto"
            />
          </Link>
        </div>
        
        <div className="flex items-center gap-2">
          <Button variant="ghost" size="sm" className="md:hidden">
            <Search className="h-4 w-4" />
          </Button>
          
          {user ? (
            <>
              <Button variant="outline" size="sm" onClick={() => navigate("/create-listing")}>
                <Plus className="h-4 w-4 mr-1" />
                <span className="hidden sm:inline">List Property</span>
              </Button>
              <Button variant="ghost" size="sm" onClick={() => navigate("/profile")}>
                <User className="h-4 w-4" />
              </Button>
            </>
          ) : (
            <Button variant="outline" size="sm" onClick={() => navigate("/auth")}>
              Sign In
            </Button>
          )}
        </div>
      </div>
    </header>
  );
};

export default Header;