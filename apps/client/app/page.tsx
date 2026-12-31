import { GetStartedButton } from "@/components/getStarted-button";

export default function Home() {
  return (
    <div className="h-screen flex flex-col items-center justify-center font-sans gap-2">
      Hello there!
      <GetStartedButton />
    </div>
  );
}
