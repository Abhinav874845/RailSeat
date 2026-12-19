package com.railseat.service;

import com.railseat.dto.StationDto;
import com.railseat.entity.Station;
import com.railseat.repository.StationRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class StationService {

    private final StationRepository stationRepository;

    public StationService(StationRepository stationRepository) {
        this.stationRepository = stationRepository;
    }

    public List<StationDto> listStations(String query) {
        List<Station> stations = (query == null || query.isBlank())
                ? stationRepository.findAllByOrderByCityAscNameAsc()
                : stationRepository.searchStations(query.trim());

        return stations.stream()
                .map(s -> new StationDto(s.getId(), s.getCode(), s.getName(), s.getCity(), s.getState()))
                .toList();
    }
}
