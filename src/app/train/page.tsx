import { Suspense } from "react";
import { Trainer } from "./trainer";

export default function TrainPage() {
  return (
    <Suspense>
      <Trainer />
    </Suspense>
  );
}
