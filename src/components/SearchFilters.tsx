import { Search, X, ChevronDown } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Slider } from "@/components/ui/slider";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";

interface SearchFiltersProps {
  searchTerm: string;
  onSearchChange: (value: string) => void;
  selectedType: string;
  onTypeChange: (value: string) => void;
  selectedGender: string;
  onGenderChange: (value: string) => void;
  selectedBudgetRange: [number, number];
  onBudgetRangeChange: (value: number[]) => void;
  onClearFilters: () => void;
}

const SearchFilters = ({
  searchTerm,
  onSearchChange,
  selectedType,
  onTypeChange,
  selectedGender,
  onGenderChange,
  selectedBudgetRange,
  onBudgetRangeChange,
  onClearFilters,
}: SearchFiltersProps) => {
  const clamp = (val: number, min: number, max: number) => Math.min(Math.max(val, min), max);
  const handleMinBudgetInput = (value: string) => {
    const num = Number(value || 0);
    const min = clamp(num, 0, selectedBudgetRange[1]);
    onBudgetRangeChange([min, selectedBudgetRange[1]]);
  };
  const handleMaxBudgetInput = (value: string) => {
    const num = Number(value || 0);
    const max = clamp(num, selectedBudgetRange[0], 30000);
    onBudgetRangeChange([selectedBudgetRange[0], max]);
  };

  return (
    <div className="bg-card border-b">
      <div className="container px-4 py-4 space-y-4">
        {/* Main Search + Desktop Filters (LinkedIn-like) */}
        <div className="flex flex-col gap-3 md:flex-row md:items-center">
          {/* Search bar */}
          <div className="flex-1">
            <label htmlFor="global-search" className="sr-only">Search listings</label>
            <div className="flex items-center rounded-full border bg-background px-4 py-2.5 md:py-2">
              <Search className="h-4 w-4 text-muted-foreground" />
              <Input
                id="global-search"
                placeholder="Search by hostel name or location..."
                className="h-9 md:h-8 border-0 bg-transparent focus-visible:ring-0 focus-visible:ring-offset-0 px-3 text-[15px] placeholder:text-muted-foreground"
                value={searchTerm}
                onChange={(e) => onSearchChange(e.target.value)}
              />
            </div>
          </div>

          {/* Desktop pill filters */}
          <div className="hidden md:flex items-center gap-2">
            <Select value={selectedType} onValueChange={onTypeChange}>
              <SelectTrigger className="h-9 rounded-full px-3 text-sm min-w-[120px]">
                <SelectValue placeholder="Type" />
              </SelectTrigger>
              <SelectContent className="z-50 bg-popover min-w-max">
                <SelectItem value="all">All Types</SelectItem>
                <SelectItem value="hostel">Hostel</SelectItem>
                <SelectItem value="flat">Flat</SelectItem>
                <SelectItem value="house">House</SelectItem>
              </SelectContent>
            </Select>

            <Select value={selectedGender} onValueChange={onGenderChange}>
              <SelectTrigger className="h-9 rounded-full px-3 text-sm min-w-[110px]">
                <SelectValue placeholder="Gender" />
              </SelectTrigger>
               <SelectContent className="z-50 bg-popover min-w-max">
                <SelectItem value="all">All</SelectItem>
                <SelectItem value="men">Men</SelectItem>
                <SelectItem value="women">Women</SelectItem>
                <SelectItem value="unisex">Unisex</SelectItem>
              </SelectContent>
            </Select>

            <Popover>
              <PopoverTrigger asChild>
                <Button variant="outline" className="h-9 rounded-full px-3 text-sm">
                  {(selectedBudgetRange[0] !== 0 || selectedBudgetRange[1] !== 30000)
                    ? `₹${selectedBudgetRange[0].toLocaleString()} - ₹${selectedBudgetRange[1].toLocaleString()}`
                    : 'Budget'}
                  <ChevronDown className="ml-1 h-4 w-4 opacity-70" />
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto min-w-max p-4 z-50" align="start">
                <div className="flex items-center justify-between mb-2">
                  <div className="text-xs text-muted-foreground">Budget (₹/month)</div>
                  <div className="text-sm font-medium">₹{selectedBudgetRange[0].toLocaleString()} - ₹{selectedBudgetRange[1].toLocaleString()}</div>
                </div>
                <div className="px-1">
                  <Slider
                    min={0}
                    max={30000}
                    step={500}
                    value={selectedBudgetRange}
                    onValueChange={onBudgetRangeChange}
                    className="w-full"
                  />
                </div>
                <div className="mt-3 grid grid-cols-2 gap-2">
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-muted-foreground">Min</span>
                    <Input
                      type="number"
                      inputMode="numeric"
                      className="h-9"
                      value={selectedBudgetRange[0]}
                      onChange={(e) => handleMinBudgetInput(e.target.value)}
                    />
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-muted-foreground">Max</span>
                    <Input
                      type="number"
                      inputMode="numeric"
                      className="h-9"
                      value={selectedBudgetRange[1]}
                      onChange={(e) => handleMaxBudgetInput(e.target.value)}
                    />
                  </div>
                </div>
                <div className="mt-3 flex justify-between">
                  <Button variant="ghost" size="sm" onClick={() => onBudgetRangeChange([0, 30000])}>Reset</Button>
                </div>
              </PopoverContent>
            </Popover>

            {(selectedType !== "all" ||
              selectedGender !== "all" ||
              selectedBudgetRange[0] !== 0 ||
              selectedBudgetRange[1] !== 30000 ||
              !!searchTerm) && (
              <Button variant="ghost" className="h-9" onClick={onClearFilters}>
                <X className="h-4 w-4 mr-1" />
                Clear
              </Button>
            )}
          </div>
        </div>

        {/* Mobile pill filters */}
        <div className="md:hidden grid grid-cols-3 gap-2 pb-1">
          <Select value={selectedType} onValueChange={onTypeChange}>
            <SelectTrigger className="h-9 rounded-full px-3 text-sm w-full justify-between">
              <SelectValue placeholder="Type" />
            </SelectTrigger>
             <SelectContent className="z-50 bg-popover min-w-max">
              <SelectItem value="all">All Types</SelectItem>
              <SelectItem value="hostel">Hostel</SelectItem>
              <SelectItem value="flat">Flat</SelectItem>
              <SelectItem value="house">House</SelectItem>
            </SelectContent>
          </Select>

          <Select value={selectedGender} onValueChange={onGenderChange}>
            <SelectTrigger className="h-9 rounded-full px-3 text-sm w-full justify-between">
              <SelectValue placeholder="Gender" />
            </SelectTrigger>
            <SelectContent className="z-50 bg-popover min-w-max">
              <SelectItem value="all">All</SelectItem>
              <SelectItem value="men">Men</SelectItem>
              <SelectItem value="women">Women</SelectItem>
              <SelectItem value="unisex">Unisex</SelectItem>
            </SelectContent>
          </Select>

          <Popover>
            <PopoverTrigger asChild>
              <Button variant="outline" className="h-9 rounded-full px-3 text-sm w-full justify-between">
                {(selectedBudgetRange[0] !== 0 || selectedBudgetRange[1] !== 30000)
                  ? `₹${selectedBudgetRange[0].toLocaleString()} - ₹${selectedBudgetRange[1].toLocaleString()}`
                  : 'Budget'}
                <ChevronDown className="ml-1 h-4 w-4 opacity-70" />
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto min-w-max p-4 z-50" align="start">
              <div className="flex items-center justify-between mb-2">
                <div className="text-xs text-muted-foreground">Budget (₹/month)</div>
                <div className="text-sm font-medium">₹{selectedBudgetRange[0].toLocaleString()} - ₹{selectedBudgetRange[1].toLocaleString()}</div>
              </div>
              <div className="px-1">
                <Slider
                  min={0}
                  max={30000}
                  step={500}
                  value={selectedBudgetRange}
                  onValueChange={onBudgetRangeChange}
                  className="w-full"
                />
              </div>
              <div className="mt-3 grid grid-cols-2 gap-2">
                <div className="flex items-center gap-2">
                  <span className="text-xs text-muted-foreground">Min</span>
                  <Input
                    type="number"
                    inputMode="numeric"
                    className="h-9"
                    value={selectedBudgetRange[0]}
                    onChange={(e) => handleMinBudgetInput(e.target.value)}
                  />
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xs text-muted-foreground">Max</span>
                  <Input
                    type="number"
                    inputMode="numeric"
                    className="h-9"
                    value={selectedBudgetRange[1]}
                    onChange={(e) => handleMaxBudgetInput(e.target.value)}
                  />
                </div>
              </div>
              <div className="mt-3 flex justify-between">
                <Button variant="ghost" size="sm" onClick={() => onBudgetRangeChange([0, 30000])}>Reset</Button>
              </div>
            </PopoverContent>
          </Popover>

          {(selectedType !== "all" ||
            selectedGender !== "all" ||
            selectedBudgetRange[0] !== 0 ||
            selectedBudgetRange[1] !== 30000 ||
            !!searchTerm) && (
            <Button variant="ghost" className="h-9" onClick={onClearFilters}>
              <X className="h-4 w-4 mr-1" />
              Clear
            </Button>
          )}
        </div>

        {/* Active Filters */}
        {(selectedType !== "all" ||
          selectedGender !== "all" ||
          selectedBudgetRange[0] !== 0 ||
          selectedBudgetRange[1] !== 30000) && (
          <div className="flex gap-2 flex-wrap">
            {selectedType !== "all" && (
              <Badge variant="secondary" className="gap-1 rounded-full">
                Type: {selectedType.charAt(0).toUpperCase() + selectedType.slice(1)}
                <button
                  className="ml-1 hover:bg-muted rounded-full"
                  onClick={() => onTypeChange("all")}
                  aria-label="Clear type filter"
                >
                  ×
                </button>
              </Badge>
            )}
            {selectedGender !== "all" && (
              <Badge variant="secondary" className="gap-1 rounded-full">
                Gender: {selectedGender.charAt(0).toUpperCase() + selectedGender.slice(1)}
                <button
                  className="ml-1 hover:bg-muted rounded-full"
                  onClick={() => onGenderChange("all")}
                  aria-label="Clear gender filter"
                >
                  ×
                </button>
              </Badge>
            )}
            {(selectedBudgetRange[0] !== 0 || selectedBudgetRange[1] !== 30000) && (
              <Badge variant="secondary" className="gap-1 rounded-full">
                Budget: ₹{selectedBudgetRange[0].toLocaleString()} - ₹{selectedBudgetRange[1].toLocaleString()}
                <button
                  className="ml-1 hover:bg-muted rounded-full"
                  onClick={() => onBudgetRangeChange([0, 30000])}
                  aria-label="Clear budget filter"
                >
                  ×
                </button>
              </Badge>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default SearchFilters;
