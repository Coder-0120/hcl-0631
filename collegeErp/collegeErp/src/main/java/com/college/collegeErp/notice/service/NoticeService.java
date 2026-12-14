package com.college.collegeErp.notice.service;
import com.college.collegeErp.notice.dto.NoticeRequest;
import com.college.collegeErp.notice.entity.Notice;
import com.college.collegeErp.notice.repository.NoticeRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.time.LocalDate;
import java.util.List;
@Service @RequiredArgsConstructor
public class NoticeService {
 private final NoticeRepository repository;
 @Transactional public Notice create(NoticeRequest r,String email){
  if(r.expiryDate()!=null && r.publishDate()!=null && r.expiryDate().isBefore(r.publishDate())) throw new IllegalArgumentException("Expiry date cannot be before publish date");
  return repository.save(Notice.builder().title(r.title()).content(r.content()).publishDate(r.publishDate()==null?LocalDate.now():r.publishDate()).expiryDate(r.expiryDate()).published(r.published()==null?true:r.published()).createdBy(email).build());
 }
 public List<Notice> visible(){LocalDate d=LocalDate.now();return java.util.stream.Stream.concat(repository.findAllByPublishedTrueAndPublishDateLessThanEqualAndExpiryDateIsNullOrderByPublishDateDesc(d).stream(),repository.findAllByPublishedTrueAndPublishDateLessThanEqualAndExpiryDateGreaterThanEqualOrderByPublishDateDesc(d,d).stream()).toList();}
 public List<Notice> all(){return repository.findAllByOrderByCreatedAtDesc();}
 @Transactional public void delete(Long id){if(!repository.existsById(id))throw new IllegalArgumentException("Notice not found");repository.deleteById(id);}
}
