import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";
import { CareerCard } from "@/components/career/CareerCard";
import { useAuth } from "@/hooks/useAuth";
import { CareerPath } from "@shared/schema";
import { Search, Filter, TrendingUp, Users, MapPin } from "lucide-react";

export default function CareerExplorer() {
  const { user } = useAuth();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedIndustry, setSelectedIndustry] = useState<string>("");
  const [selectedExperience, setSelectedExperience] = useState<string>("");

  // Fetch career paths with filters
  const { data: careerPaths = [], isLoading } = useQuery<CareerPath[]>({
    queryKey: [
      '/api/career-paths',
      { search: searchQuery, industry: selectedIndustry, experienceLevel: selectedExperience }
    ],
  });

  const handleExploreCareer = (career: CareerPath) => {
    // In a real app, this would navigate to career detail page
    console.log('Exploring career:', career.title);
  };

  const industries = [
    "Technology",
    "Healthcare", 
    "Finance",
    "Education",
    "Manufacturing",
    "Retail",
    "Consulting",
    "Government"
  ];

  const experienceLevels = [
    "Entry Level",
    "Mid Level", 
    "Senior Level",
    "Executive"
  ];

  const filteredCareers = careerPaths.filter(career => {
    const matchesSearch = !searchQuery || 
      career.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      career.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      career.requiredSkills?.some(skill => 
        skill.toLowerCase().includes(searchQuery.toLowerCase())
      );
    
    const matchesIndustry = !selectedIndustry || career.industry === selectedIndustry;
    const matchesExperience = !selectedExperience || career.experienceLevel === selectedExperience;
    
    return matchesSearch && matchesIndustry && matchesExperience;
  });

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-foreground mb-2">
            Explore Career Opportunities
          </h1>
          <p className="text-lg text-muted-foreground">
            Discover trending career paths in India's job market with real-time data and AI-powered insights.
          </p>
        </div>

        {/* Search and Filters */}
        <Card className="mb-8">
          <CardContent className="p-6">
            <div className="grid md:grid-cols-4 gap-4">
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-foreground mb-2">
                  Search Career Roles
                </label>
                <div className="relative">
                  <Input
                    type="text"
                    placeholder="e.g., Data Scientist, Frontend Developer"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-10"
                    data-testid="input-career-search"
                  />
                  <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                </div>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">
                  Industry
                </label>
                <Select value={selectedIndustry} onValueChange={setSelectedIndustry}>
                  <SelectTrigger data-testid="select-industry">
                    <SelectValue placeholder="All Industries" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="">All Industries</SelectItem>
                    {industries.map(industry => (
                      <SelectItem key={industry} value={industry}>
                        {industry}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">
                  Experience Level
                </label>
                <Select value={selectedExperience} onValueChange={setSelectedExperience}>
                  <SelectTrigger data-testid="select-experience">
                    <SelectValue placeholder="All Levels" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="">All Levels</SelectItem>
                    {experienceLevels.map(level => (
                      <SelectItem key={level} value={level}>
                        {level}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Market Insights */}
        <div className="grid md:grid-cols-3 gap-6 mb-8">
          <Card>
            <CardContent className="p-6 text-center">
              <TrendingUp className="h-8 w-8 text-primary mx-auto mb-3" />
              <div className="text-2xl font-bold text-foreground">500+</div>
              <div className="text-sm text-muted-foreground">Career Paths Available</div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-6 text-center">
              <Users className="h-8 w-8 text-secondary mx-auto mb-3" />
              <div className="text-2xl font-bold text-foreground">50K+</div>
              <div className="text-sm text-muted-foreground">Job Openings This Month</div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-6 text-center">
              <MapPin className="h-8 w-8 text-accent mx-auto mb-3" />
              <div className="text-2xl font-bold text-foreground">28</div>
              <div className="text-sm text-muted-foreground">Cities Covered</div>
            </CardContent>
          </Card>
        </div>

        {/* Results */}
        <div className="mb-6">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold text-foreground">
              {filteredCareers.length} Career Paths Found
            </h2>
            
            {/* Active Filters */}
            <div className="flex items-center gap-2">
              {searchQuery && (
                <Badge variant="outline" className="gap-1">
                  Search: {searchQuery}
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-4 w-4 p-0"
                    onClick={() => setSearchQuery("")}
                  >
                    ×
                  </Button>
                </Badge>
              )}
              {selectedIndustry && (
                <Badge variant="outline" className="gap-1">
                  {selectedIndustry}
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-4 w-4 p-0"
                    onClick={() => setSelectedIndustry("")}
                  >
                    ×
                  </Button>
                </Badge>
              )}
              {selectedExperience && (
                <Badge variant="outline" className="gap-1">
                  {selectedExperience}
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-4 w-4 p-0"
                    onClick={() => setSelectedExperience("")}
                  >
                    ×
                  </Button>
                </Badge>
              )}
            </div>
          </div>
        </div>

        {/* Career Cards Grid */}
        {isLoading ? (
          <div className="flex justify-center py-12">
            <LoadingSpinner size="lg" />
          </div>
        ) : filteredCareers.length === 0 ? (
          <Card>
            <CardContent className="p-12 text-center">
              <Search className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-foreground mb-2">
                No careers found
              </h3>
              <p className="text-muted-foreground mb-6">
                Try adjusting your search criteria or filters to find more career paths.
              </p>
              <Button 
                variant="outline"
                onClick={() => {
                  setSearchQuery("");
                  setSelectedIndustry("");
                  setSelectedExperience("");
                }}
                data-testid="button-clear-filters"
              >
                Clear All Filters
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredCareers.map((career) => (
              <CareerCard
                key={career.id}
                career={career}
                matchScore={user ? Math.floor(Math.random() * 30) + 70 : undefined} // Mock match score
                onExplore={handleExploreCareer}
                className="floating-action"
              />
            ))}
          </div>
        )}

        {/* Load More */}
        {filteredCareers.length > 0 && (
          <div className="text-center mt-12">
            <Button 
              variant="outline" 
              size="lg"
              data-testid="button-load-more"
            >
              <Filter className="mr-2 h-4 w-4" />
              Explore More Career Paths
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
