/** care: a care promise and eight price pills that settle from a scatter into one block (animation: scene:care) */
export default function Care() {
  return (
    <section id="care" data-8b-section="care">
      <div className="cr__head">
        <h2 className="m-text-2" data-8b-motion="voices"><span className="v-a">Looked After</span> <span className="v-b m-text-4">For As Long As You Wear It</span></h2>
        <p className="m-text">Cleaning and a claw check are free for every Oriel piece, for life. For everything else — ours or not — these are our prices.</p>
      </div>
      <ul className="cr__pills" data-8b-items=":scope > li">
        <li className="cr__pill cr__pill--free">
          <span className="m-text-6">Cleaning &amp; claw check</span>
          <span className="m-text-5 cr__price">Free, for life</span>
        </li>
        <li className="cr__pill">
          <span className="m-text-6">Ring resizing</span>
          <span className="m-text-5 cr__price">from £45</span>
        </li>
        <li className="cr__pill">
          <span className="m-text-6">Pearl restringing</span>
          <span className="m-text-5 cr__price">from £55</span>
        </li>
        <li className="cr__pill">
          <span className="m-text-6">White gold re-plating</span>
          <span className="m-text-5 cr__price">£60</span>
        </li>
        <li className="cr__pill">
          <span className="m-text-6">Chain &amp; clasp repair</span>
          <span className="m-text-5 cr__price">from £35</span>
        </li>
        <li className="cr__pill">
          <span className="m-text-6">Stone re-setting</span>
          <span className="m-text-5 cr__price">from £80</span>
        </li>
        <li className="cr__pill">
          <span className="m-text-6">Hand engraving</span>
          <span className="m-text-5 cr__price">from £40</span>
        </li>
        <li className="cr__pill">
          <span className="m-text-6">Insurance valuation</span>
          <span className="m-text-5 cr__price">£50</span>
        </li>
      </ul>
    </section>
  );
}
