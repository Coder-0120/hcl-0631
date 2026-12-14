package com.college.collegeErp.notice.repository;
import com.college.collegeErp.notice.entity.Notice;
import org.springframework.data.jpa.repository.JpaRepository;
import java.time.LocalDate;
import java.util.List;
public interface NoticeRepository extends JpaRepository<Notice,Long> {
 List<Notice> findAllByPublishedTrueAndPublishDateLessThanEqualAndExpiryDateIsNullOrderByPublishDateDesc(LocalDate date);
 List<Notice> findAllByPublishedTrueAndPublishDateLessThanEqualAndExpiryDateGreaterThanEqualOrderByPublishDateDesc(LocalDate publish,LocalDate expiry);
 List<Notice> findAllByOrderByCreatedAtDesc();
}
