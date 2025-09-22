import Map from 'react-map-gl/maplibre';
import 'maplibre-gl/dist/maplibre-gl.css';

export default function Maps() {
    return (
        <Map
            initialViewState={{
                longitude: -122.4,
                latitude: 37.8,
                zoom: 14
            }}
            style={{ width: 600, height: 400 }}
            mapStyle="https://api.maptiler.com/maps/streets-v2/tiles.json?key=TKpCVmZi1bpvfh2dJZlA"
        />
    );
}