import { MapPin, Phone, Wifi, Car, Utensils, Waves } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";

interface ListingCardProps {
  id: string;
  title: string;
  location: string;
  type: "hostel" | "flat" | "house";
  rent: number;
  gender: "men" | "women" | "unisex";
  facilities: string[];
  images: string[];
  contactNumber: string;
  postedBy: string;
}

const facilityIcons = {
  wifi: Wifi,
  parking: Car,
  meals: Utensils,
  laundry: Waves,
};

const ListingCard = ({ 
  id,
  title, 
  location, 
  type, 
  rent, 
  gender, 
  facilities, 
  images, 
  contactNumber,
  postedBy 
}: ListingCardProps) => {
  const navigate = useNavigate();

  const handleCardClick = () => {
    navigate(`/listing/${id}`);
  };

  const handleCallClick = (e: React.MouseEvent) => {
    e.stopPropagation(); // Prevent card click when call button is clicked
    window.location.href = `tel:${contactNumber}`;
  };
  return (
    <Card className="overflow-hidden hover:shadow-[var(--shadow-hover)] transition-[var(--transition-smooth)] cursor-pointer" onClick={handleCardClick}>
      <div className="aspect-[4/3] relative overflow-hidden">
        <img 
          src={images[0] || "/placeholder.svg"} 
          alt={title}
          className="w-full h-full object-cover hover:scale-105 transition-[var(--transition-smooth)]"
        />
        <Badge 
          variant={type === "hostel" ? "default" : "secondary"} 
          className="absolute top-2 left-2"
        >
          {type.charAt(0).toUpperCase() + type.slice(1)}
        </Badge>
        <Badge 
          variant={gender === "unisex" ? "outline" : "secondary"}
          className="absolute top-2 right-2"
        >
          {gender === "unisex" ? "Unisex" : gender.charAt(0).toUpperCase() + gender.slice(1)}
        </Badge>
      </div>
      
      <CardContent className="p-4 space-y-3">
        <div>
          <h3 className="font-semibold text-lg line-clamp-1">{title}</h3>
          <div className="flex items-center gap-1 text-muted-foreground text-sm">
            <MapPin className="h-3 w-3" />
            <span className="line-clamp-1">{location}</span>
          </div>
        </div>
        
        <div className="flex items-center gap-2 flex-wrap">
          {facilities.slice(0, 3).map((facility) => {
            const Icon = facilityIcons[facility as keyof typeof facilityIcons];
            return Icon ? (
              <div key={facility} className="flex items-center gap-1 text-xs text-muted-foreground">
                <Icon className="h-3 w-3" />
                <span className="capitalize">{facility}</span>
              </div>
            ) : null;
          })}
          {facilities.length > 3 && (
            <span className="text-xs text-muted-foreground">+{facilities.length - 3} more</span>
          )}
        </div>
        
        <div className="flex items-center justify-between">
          <div>
            <div className="font-semibold text-lg">₹{rent.toLocaleString()}/month</div>
            <div className="text-xs text-muted-foreground">Posted by {postedBy}</div>
          </div>
          <Button size="sm" variant="outline" className="shrink-0" onClick={handleCallClick}>
            <Phone className="h-3 w-3 mr-1" />
            Call
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};

export default ListingCard;