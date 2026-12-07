export default function Banner({ sub }) {
  return (
    <div className="banner">
      <h1>Audience Poll</h1>
      {sub ? <p>{sub}</p> : null}
    </div>
  );
}
