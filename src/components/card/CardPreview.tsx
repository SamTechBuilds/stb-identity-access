import { useState } from "react";
import { RotateCw, Download, FileImage } from "lucide-react";
import type { Member, IdentityCard, CardIssuance, Department, Role } from "../../lib/api";
import { CardFace } from "./IdentityCard";
import { Button } from "../ui/Primitives";

export function CardPreview({
  member,
  card,
  issuance,
  department,
  role,
  showExport = true,
}: {
  member: Member;
  card: IdentityCard;
  issuance: CardIssuance;
  department?: Department;
  role?: Role;
  showExport?: boolean;
}) {
  const [flipped, setFlipped] = useState(false);

  return (
    <div className="w-full">
      <div className="[perspective:1600px]">
        <div
          className="relative transition-transform duration-700 [transform-style:preserve-3d]"
          style={{ transform: flipped ? "rotateY(180deg)" : "rotateY(0deg)" }}
        >
          <div className="[backface-visibility:hidden]">
            <CardFace member={member} card={card} issuance={issuance} department={department} role={role} face="front" />
          </div>
          <div className="absolute inset-0 [backface-visibility:hidden] [transform:rotateY(180deg)]">
            <CardFace member={member} card={card} issuance={issuance} department={department} role={role} face="back" />
          </div>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
        <Button variant="secondary" size="sm" onClick={() => setFlipped((f) => !f)}>
          <RotateCw size={14} />
          Flip card
        </Button>
        {showExport && (
          <>
            <Button variant="secondary" size="sm" title="Phase 2: server-generated export">
              <FileImage size={14} />
              Download PNG
            </Button>
            <Button variant="secondary" size="sm" title="Phase 2: server-generated export">
              <Download size={14} />
              Download PDF
            </Button>
          </>
        )}
      </div>
    </div>
  );
}
