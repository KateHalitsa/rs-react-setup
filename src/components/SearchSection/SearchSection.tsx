import { useState, type ChangeEvent } from "react";
import { METRICS, type Metric, type SearchParam } from "../../types/types";

type Props = {
  onSearch: (value: SearchParam) => void;
};
export function SearchSection({onSearch}:Props){
    const [location, setLocation]= useState('');
    const [metrics, setMetrics]=useState(METRICS[0] as Metric);
    
    
    function handleChangeLocation(e:ChangeEvent<HTMLInputElement>){
        setLocation(e.target.value);
    }
    function handleChangeMetric(e:ChangeEvent<HTMLSelectElement>){
        setMetrics(e.target.value as Metric);
    }
      function handleSearch() {
        onSearch({city:location,metric: metrics});
    }
    return(<>
    <input type="text" placeholder="Enter city name" onChange={handleChangeLocation}></input>
    <select onChange={handleChangeMetric}>
        {METRICS.map((metric) => (
        <option key={metric} value={metric}>
          {metric}
        </option>
      ))}
        </select>
    <button onClick={handleSearch}>Search</button>
    </>)

}