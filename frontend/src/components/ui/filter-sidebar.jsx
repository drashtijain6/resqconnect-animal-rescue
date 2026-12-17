import React from "react";
import Card, { CardContent } from "./card-improved";
import { Input } from "./input";
import { Button } from "./button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "./select";
import { Slider } from "./slider";
import {
  Filter,
  AlertCircle,
  CheckCircle2,
  Truck,
  Heart,
  XCircle,
} from "lucide-react";

const FilterSidebar = ({
  filters,
  onChange,
  onReset,
  onClose,
  className = "",
}) => {
  return (
    <aside className={`hidden md:block ${className} `}>
      <Card className="sticky top-24 max-h-[80vh] overflow-auto p-6 shadow-md">
        <div className="mb-3 h-1 rounded-full bg-gradient-to-r from-blue-500 to-green-400" />
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <Filter className="h-5 w-5 text-blue-600" />
            <h3 className="text-lg font-semibold text-gray-900">Filters</h3>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={onReset}
            className="text-sm border-none"
          >
            Reset
          </Button>
        </div>

        <CardContent>
          <div className="space-y-4">
            <div>
              <Input
                placeholder="Search by species or location..."
                value={filters.search}
                onChange={(e) => onChange("search", e.target.value)}
                className="border-2 border-gray-200"
              />
            </div>

            <div>
              <label className="text-sm font-semibold text-gray-700 uppercase mb-2 block">
                Status
              </label>
              <Select
                value={filters.status}
                onValueChange={(v) => onChange("status", v)}
              >
                <SelectTrigger className="border-2 border-gray-200">
                  <SelectValue placeholder="All Statuses" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="reported" icon={<AlertCircle />}>
                    Reported
                  </SelectItem>
                  <SelectItem value="accepted" icon={<CheckCircle2 />}>
                    Accepted
                  </SelectItem>
                  <SelectItem value="in_transit" icon={<Truck />}>
                    In Transit
                  </SelectItem>
                  <SelectItem value="rescued" icon={<Heart />}>
                    Rescued
                  </SelectItem>
                  <SelectItem value="rejected" icon={<XCircle />}>
                    Rejected
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <label className="text-sm font-semibold text-gray-700 uppercase mb-2 block">
                Category
              </label>
              <Select
                value={filters.category}
                onValueChange={(v) => onChange("category", v)}
              >
                <SelectTrigger className="border-2 border-gray-200">
                  <SelectValue placeholder="All Categories" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Categories</SelectItem>
                  <SelectItem value="bird">Bird</SelectItem>
                  <SelectItem value="animal">Animal</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <label className="text-sm font-semibold text-gray-700 uppercase mb-2 block">
                Severity
              </label>
              <Select
                value={filters.severity}
                onValueChange={(v) => onChange("severity", v)}
              >
                <SelectTrigger className="border-2 border-gray-200">
                  <SelectValue placeholder="All Severities" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Severities</SelectItem>
                  <SelectItem value="low">
                    <span className="inline-block h-2 w-2 mr-2 rounded-full bg-green-400" />
                    Low
                  </SelectItem>
                  <SelectItem value="medium">
                    <span className="inline-block h-2 w-2 mr-2 rounded-full bg-yellow-400" />
                    Medium
                  </SelectItem>
                  <SelectItem value="high">
                    <span className="inline-block h-2 w-2 mr-2 rounded-full bg-orange-400" />
                    High
                  </SelectItem>
                  <SelectItem value="critical">
                    <span className="inline-block h-2 w-2 mr-2 rounded-full bg-red-400" />
                    Critical
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <label className="text-sm font-semibold text-gray-700 uppercase mb-3 block">
                Distance: {filters.distance || 20} km
              </label>
              <Slider
                value={[filters.distance || 20]}
                max={100}
                min={1}
                onValueChange={(val) => onChange("distance", val[0])}
              />
            </div>

            <div className="flex gap-3 pt-4">
              <Button variant="secondary" onClick={onReset} className="flex-1">
                Reset Filters
              </Button>
              <Button
                onClick={onClose}
                className="flex-1 bg-blue-600 hover:bg-blue-700 text-white"
              >
                Apply
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </aside>
  );
};

export default FilterSidebar;
