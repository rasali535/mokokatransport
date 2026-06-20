import Link from "next/link";
import Form from "next/form";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function Home() {
  return (
    <div className="flex flex-col min-h-screen bg-slate-50">
      {/* Hero Section */}
      <main className="flex-1 flex flex-col items-center">
        <section className="w-full relative flex items-center justify-center min-h-[85vh] overflow-hidden bg-gradient-to-br from-blue-900 via-blue-800 to-indigo-900">
          {/* Decorative Background Elements */}
          <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
            <div className="absolute top-[-10%] left-[-10%] w-96 h-96 bg-orange-500/20 rounded-full blur-3xl" />
            <div className="absolute bottom-[-10%] right-[-10%] w-[40rem] h-[40rem] bg-indigo-500/20 rounded-full blur-3xl" />
          </div>

          <div className="container relative z-10 px-4 md:px-6 flex flex-col lg:flex-row items-center gap-12 lg:gap-24">
            
            {/* Hero Text */}
            <div className="flex-1 space-y-6 text-center lg:text-left mt-12 lg:mt-0">
              <div className="inline-block px-4 py-1.5 rounded-full bg-white/10 text-blue-100 text-sm font-semibold backdrop-blur-md border border-white/10 mb-2">
                ✨ The future of transport in Botswana
              </div>
              <h1 className="text-5xl lg:text-7xl font-black text-white leading-tight tracking-tight">
                Travel Smart, <br/>
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-400 to-orange-600">
                  Travel Mokoka.
                </span>
              </h1>
              <p className="text-lg text-blue-100/90 max-w-xl mx-auto lg:mx-0 font-medium">
                Experience seamless booking, comfortable rides, and real-time tracking across all major routes.
              </p>
            </div>

            {/* Glassmorphism Search Card */}
            <div className="flex-1 w-full max-w-md">
              <Card className="border-0 shadow-2xl bg-white/10 backdrop-blur-xl ring-1 ring-white/20 rounded-3xl overflow-hidden">
                <CardHeader className="bg-white/5 border-b border-white/10 pb-6">
                  <CardTitle className="text-2xl font-bold text-white">Find your ride</CardTitle>
                  <CardDescription className="text-blue-100/70 text-base">
                    Search and book tickets instantly.
                  </CardDescription>
                </CardHeader>
                <CardContent className="p-6">
                  <Form action="/search" className="grid gap-5">
                    <div className="grid gap-2 relative group">
                      <Label htmlFor="origin" className="text-blue-50 font-medium ml-1">From</Label>
                      <Input 
                        id="origin" 
                        name="origin" 
                        placeholder="e.g. Gaborone" 
                        required 
                        className="h-12 bg-white/10 border-white/20 text-white placeholder:text-white/40 focus:bg-white/20 focus:ring-orange-500 rounded-xl transition-all"
                      />
                    </div>
                    
                    <div className="grid gap-2 relative group">
                      <Label htmlFor="destination" className="text-blue-50 font-medium ml-1">To</Label>
                      <Input 
                        id="destination" 
                        name="destination" 
                        placeholder="e.g. Maun" 
                        required 
                        className="h-12 bg-white/10 border-white/20 text-white placeholder:text-white/40 focus:bg-white/20 focus:ring-orange-500 rounded-xl transition-all"
                      />
                    </div>

                    <div className="grid gap-2">
                      <Label htmlFor="date" className="text-blue-50 font-medium ml-1">Date of Travel</Label>
                      <Input 
                        id="date" 
                        name="date" 
                        type="date" 
                        required 
                        className="h-12 bg-white/10 border-white/20 text-white placeholder:text-white/40 focus:bg-white/20 focus:ring-orange-500 rounded-xl transition-all [color-scheme:dark]"
                      />
                    </div>

                    <Button type="submit" className="w-full mt-4 h-14 text-lg font-bold bg-orange-500 hover:bg-orange-600 text-white rounded-xl shadow-lg hover:shadow-orange-500/25 transition-all">
                      Search Trips
                    </Button>
                  </Form>
                </CardContent>
              </Card>
            </div>
            
          </div>
        </section>
      </main>
    </div>
  );
}
