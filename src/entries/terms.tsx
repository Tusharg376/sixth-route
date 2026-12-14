import { mount } from "../mount";
import { Legal } from "../pages/Legal";
import { TERMS } from "../legal";

mount(() => <Legal doc={TERMS} />);
